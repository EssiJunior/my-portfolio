// Post-build prerender: loads each route of the built SPA in headless Chrome and
// saves the rendered HTML, so crawlers that don't run JavaScript (most AI crawlers,
// link-preview bots) see real content instead of an empty <div id="root">.
//
// Output: dist/index.html (home) and dist/<route>.html for the others. Vercel serves
// them via "cleanUrls" (vercel.json); Apache via public/.htaccess.
//
// This step never fails the build: if no browser can be launched or a page fails,
// it logs a warning and the plain SPA build is deployed as before.
// Set SKIP_PRERENDER=1 to skip it.

import { existsSync } from 'node:fs';
import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { preview } from 'vite';

// Keep in step with the routes in src/containers/AnimatedRoutes.jsx and public/sitemap.xml.
const ROUTES = ['/', '/about', '/experience', '/projects', '/resume', '/contact'];

const DIST = resolve('dist');
const log = (...args) => console.log('[prerender]', ...args);

async function launchBrowser() {
  const { default: puppeteer } = await import('puppeteer-core');
  const args = ['--no-sandbox', '--disable-gpu', '--hide-scrollbars'];

  const candidates = [
    process.env.PUPPETEER_EXECUTABLE_PATH,
    process.env.CHROME_PATH,
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/usr/bin/google-chrome',
    '/usr/bin/google-chrome-stable',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
  ].filter(Boolean);

  const local = candidates.find((path) => existsSync(path));
  if (local) {
    log('using browser', local);
    return puppeteer.launch({ executablePath: local, headless: true, args });
  }

  // No system browser (e.g. the Vercel build image): use the Lambda-ready Chromium build.
  if (process.platform === 'linux') {
    const { default: chromium } = await import('@sparticuz/chromium');
    log('using @sparticuz/chromium');
    return puppeteer.launch({
      executablePath: await chromium.executablePath(),
      headless: true,
      args: [...chromium.args, ...args],
    });
  }

  throw new Error('no Chrome/Chromium/Edge found; set CHROME_PATH');
}

// Runs in the page: drop markup that is heavy and useless without JS.
function cleanDom() {
  // Lottie animations render hundreds of KB of SVG paths and base64 images.
  document.querySelectorAll('svg').forEach((svg) => {
    if (svg.querySelector('[id^="__lottie_element"]')) svg.remove();
  });
  // three.js canvases are empty in static HTML.
  document.querySelectorAll('#root canvas').forEach((canvas) => canvas.remove());
}

async function renderRoute(browser, origin, route) {
  const page = await browser.newPage();
  try {
    await page.setViewport({ width: 1300, height: 900 });
    // Not 'networkidle': some pages (e.g. /contact) keep requests open and never go idle.
    await page.goto(origin + route, { waitUntil: 'load', timeout: 45000 });
    await page.waitForSelector('#root h1', { timeout: 20000 });
    await page.waitForNetworkIdle({ idleTime: 500, timeout: 8000 }).catch(() => {});
    // Let Helmet flush its head tags and entry animations settle.
    await new Promise((r) => setTimeout(r, 1500));
    await page.evaluate(cleanDom);

    return await page.evaluate(() => ({
      root: document.getElementById('root').innerHTML,
      head: [...document.head.querySelectorAll('title, [data-rh]')]
        .map((el) => el.outerHTML)
        .join('\n    '),
      preloads: [...document.head.querySelectorAll('link[rel="modulepreload"]')]
        .map((el) => el.outerHTML)
        .join('\n    '),
    }));
  } finally {
    await page.close();
  }
}

function buildHtml(template, { root, head, preloads }) {
  const html = template
    // Drop the template's fallback tags; the page's own Helmet tags replace them.
    .replace(/<title>[\s\S]*?<\/title>\s*/, '')
    .replace(/<meta\b[^>]*\bdata-rh="true"[^>]*>\s*/g, '')
    // Function replacements: page HTML can contain "$&"-style sequences.
    .replace('</head>', () => `    ${head}\n    ${preloads}\n</head>`)
    .replace('<div id="root"></div>', () => `<div id="root">${root}</div>`);

  if (!html.includes(root.slice(0, 200))) throw new Error('could not inject #root');
  return html;
}

async function main() {
  if (process.env.SKIP_PRERENDER === '1') return log('skipped (SKIP_PRERENDER=1)');

  const templatePath = resolve(DIST, 'index.html');
  const template = await readFile(templatePath, 'utf8');
  if (!template.includes('<div id="root"></div>')) throw new Error('dist/index.html has no empty #root; already prerendered?');

  const server = await preview({ preview: { port: 4179, strictPort: false, open: false }, logLevel: 'warn' });
  const origin = server.resolvedUrls.local[0].replace(/\/$/, '');
  let browser;
  const results = {};

  try {
    browser = await launchBrowser();
    for (const route of ROUTES) {
      try {
        const rendered = await renderRoute(browser, origin, route);
        results[route] = buildHtml(template, rendered);
        log(`rendered ${route} (${Math.round(results[route].length / 1024)} KB)`);
      } catch (err) {
        console.warn(`[prerender] WARNING: ${route} failed, it stays client-rendered:`, err.message);
      }
    }
  } finally {
    await browser?.close();
    await server.close();
  }

  // Write only after every route is captured: the preview server serves dist/index.html as the template.
  for (const [route, html] of Object.entries(results)) {
    const file = route === '/' ? 'index.html' : `${route.slice(1)}.html`;
    await writeFile(resolve(DIST, file), html);
  }
  log(`done: ${Object.keys(results).length}/${ROUTES.length} routes prerendered`);
}

main().catch((err) => {
  console.warn('[prerender] WARNING: prerender skipped, deploying the plain SPA build:', err.message);
});
