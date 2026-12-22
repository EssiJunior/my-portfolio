# CLAUDE.md

Personal portfolio of Essi Junior (NDANG ESSI Pierre Junior), live at <https://www.essijunior.com> (the bare domain redirects there).
A client-side React SPA: no backend, no tests, no TypeScript. Content is hard-coded in JS data files and two translation JSONs.

## Commands

```sh
npm install --legacy-peer-deps   # the flag is required; peer deps conflict without it
npm run dev                      # http://localhost:5173
npm run build                    # outputs to dist/ (takes ~2 min, ~12.8k modules)
npm run preview
npm run lint                     # currently FAILS: see "Known issues"
```

Pushing to `main` deploys to production. `.github/workflows/deploy.yml` runs `npm install --legacy-peer-deps && npm run build` on Node 20, then FTPs `dist/` to cPanel. There is no PR or preview step, and lint is not run in CI.

**Production is actually served by Vercel** (response header `Server: Vercel`). `essijunior.com` 308-redirects to `www.essijunior.com`, so `www` is the canonical host. Vercel presumably builds from the GitHub repo on its own; the cPanel FTP job still runs, but it's unclear whether anything serves that copy. SPA fallback lives in two places, one per host: `vercel.json` (rewrite to `/index.html`) and `public/.htaccess` (Apache). Without them, every route except `/` returns a hard 404 on direct load.

There is no test suite. `/test` and `compress.js` (an imagemin to WebP script) are local-only and gitignored. To check a change, run `npm run build` and look at it in `npm run dev`, in both themes and both languages.

## Stack

- React 18 + Vite 5, JSX only. Import alias: `@` = `src/`, used in most imports; some files still use relative paths.
- Routing: `react-router-dom` v6 `BrowserRouter`. Every page is `lazy()`-loaded.
- Styling is a mix of four systems, often in the same element:
  1. Tailwind 3 utility classes (the main one).
  2. Plain CSS files next to components, written with native CSS nesting (`.hero { .brand { … } }`) and minified by lightningcss.
  3. Theme objects from `styled-components`' `ThemeProvider`, read with `useTheme()`. styled-components is used **only** for theming; there are no `styled.div` components.
  4. MUI components (Drawer, Breadcrumbs, Alert, Tooltip, icons, `useMediaQuery`).
- Animation: framer-motion (variants in `src/utils/motion.js` and `src/utils/animation-framer.jsx`), Lenis smooth scroll driven by framer's `frame` loop in `App.jsx`, Lottie, react-fast-marquee, react-just-parallax.
- 3D: three / @react-three/fiber / drei. `EarthCanvas` loads `public/planet/scene.gltf`; `StarsCanvas` uses `maath` (a transitive dependency, not in package.json).
- i18n: i18next with `en` and `fr`. Default `en`. `keySeparator: false`, so `"exp.it_instructor.point1"` is one flat key, not a nested path.
- Contact form: EmailJS (`@emailjs/browser`) using `VITE_SERVICE_ID`, `VITE_TEMPLATE_ID`, `VITE_PUBLIC_KEY` from a local `.env` (gitignored, not in the repo).
- Resume: `@react-pdf-viewer` renders `public/resume.pdf`. Its worker loads from unpkg pinned to `pdfjs-dist@3.11.174` in `App.jsx`, which matches the installed version. Keep the two in step if pdfjs-dist is ever upgraded.
- Icons: `react-icons` (Si*/Fa*/…), `@mui/icons-material`, and Lordicon web components (`<lord-icon>`, loaded by a CDN script in `index.html`, used in `Breadcrumb`).

## Architecture

```
main.jsx            HelmetProvider, global CSS imports (pdf viewer, vertical timeline, index.css)
App.jsx             theme state (dark by default), ThemeProvider, BrowserRouter, Lenis, pdf Worker
containers/AnimatedRoutes.jsx   route table, AnimatePresence + Suspense(PageLoader)
layouts/Layout.jsx  ScrollToTop, FollowMouse, ScrollProgress, Navbar, <Outlet/>, Footer
pages/              one file per route, thin; composes containers
containers/         home-page sections (Hero, About, Experience, Skills, Education, Projects, ContactBloc)
components/         reusable pieces (cards, headings, overlays, Button, SEO, canvas/…)
hoc/SectionWrapper  wraps a component in a motion.section with stagger + anchor span (used by Contact only)
utils/index.jsx     ALL portfolio content: projects, realisations, tests, experiences, toolsLibrary, navlinks
utils/utilities.jsx social links, footer/hero `tech` list, home marquee `skills`
utils/theme.js      lightTheme / darkTheme objects
utils/prop-types.js shared PropTypes shapes
styles/styles.js    shared Tailwind class strings: styles.padding, sectionHeadText, sectionSubText
```

### Routes

| Path | Page | Notes |
|---|---|---|
| `/` | `pages/Home.jsx` | Hero → About → Experience → Skills → Education → Projects (first 5) → ContactBloc |
| `/about` | `pages/About.jsx` | `AboutObjectSnippet` (code-styled bio), `ImageAlbum` (scroll-driven horizontal gallery), CTA buttons |
| `/experience` | `pages/Experience.jsx` | `experiences(t)` on a `VerticalTimeline` |
| `/projects` | `pages/Projects.jsx` | Three timelines: `projects`, `realisations`, `tests` |
| `/resume` | `pages/Resume.jsx` | PDF viewer for `/resume.pdf` |
| `/contact` | `pages/Contact.jsx` | `ContactBloc` in its "page" variant |
| `/notfound`, `*` | `pages/NotFound.jsx` | Outside `Layout` (no navbar/footer). English text is hard-coded. |

To add a route, change four places: `AnimatedRoutes.jsx` (lazy import + `<Route>` under the Layout route), `navlinks(t)` in `utils/index.jsx` (navbar, drawer and footer all read it), a translation key in **both** JSON files, and `public/sitemap.xml`. Give the page a `<SEO … link={`${baseURL}/path`} breadcrumb="Name" />` and a `<Breadcrumb label="key" to="/path" />` like the other pages. Also add the page to the "Pages" list in `public/llms.txt`.

### Page pattern

Pages and containers follow the same shape. Copy it:

```jsx
const X = memo(function X() {
  const theme = useTheme();          // from 'styled-components'
  const { t } = useTranslation();
  return (
    <main style={{ backgroundColor: theme.colors.bg, color: theme.colors.text }}>
      <Breadcrumb label="x" to="/x" />
      <SEO title="X – Essi Junior, Full-Stack Developer" description="…" name="Essi Junior"
           type="website" link={`${baseURL}/x`} breadcrumb="X" />
      <PrimaryHeading text={t('…')} subText={t('…')} once level="h1" />
      …
    </main>
  );
});
X.propTypes = themeProps;            // the codebase attaches themeProps broadly, even where it doesn't fit
export default X;
```

Imports are grouped under comment headers (`// REACT COMPONENTS`, `// CUSTOMIZED COMPONENTS`, `// UTILS`, `// ASSETS`, `// STYLES`). Keep that style.

## Content: the most common change

Almost all recent commits are "add a project" or "update the resume". Here is how to do each.

### Add or edit a project

1. Add the screenshot as `.webp` in `src/assets/projects/`, then import and export it in `src/assets/projects/index.js`.
2. Import it at the top of `src/utils/index.jsx` and add an entry to the right array:
   - `projects`: current or in-progress work. Shown on `/projects`, and **the first 5 appear on the home page** as sticky code-style cards.
   - `realisations`: client and public sites (string ids).
   - `tests`: community work, recruitment tests, tutorials (string ids).
3. Entry shape:
   ```js
   {
     id: 1,                       // see the sticky-card note below
     name: "…",
     description: "…",            // English only: project text is NOT translated
     tools: [toolsLibrary.next, toolsLibrary.tailwind, …],
     role: "Fullstack Developer",
     code: "",                    // "" hides the Code link
     demo: "https://…",           // "" hides the Demo link
     image: importedImage,        // "" shows no image
     inProgress: true,            // optional: shows the amber PingIndicator
   }
   ```
4. Need a tool that isn't listed? Add it to `toolsLibrary` in `utils/index.jsx` as `{ icon: <SiX size={30}/>, label: "X" }`. Use `icon: null` when there's no icon; `ProjectCard` then renders the label as a text pill.

**Sticky-card ids:** home-page cards get `id="sticky-card-${project.id}"`, and `index.css` defines `--index` only for `#sticky-card-1` … `#sticky-card-5`. The first five `projects` entries must therefore have ids 1–5. Inserting a project at the top means renumbering the rest, which earlier commits did.

### Update the resume

Replace `public/resume.pdf` and keep the same filename.

### Experience, education, skills, bio

- Experience: `experiences(t)` (the `/experience` timeline, with bullet points) and `experiences_tech(t)` (the home GlowCards) in `utils/index.jsx`. The two are separate lists that overlap; update both. Bullet text lives in the translation files under `exp.<role>.pointN`.
- Education: a local array inside `containers/Education.jsx`.
- Home skills marquee: `skills` in `utils/utilities.jsx`. Footer/hero tech strip: `tech`. Social links: `social`.
- The About page code snippet has its own hard-coded `skills` and `languages` arrays in `components/AboutObjectSnippet.jsx`.
- Years of experience in the hero is computed from 2021-08-01 (`yearsOfExp`).
- Contact email and phone are hard-coded in `layouts/Footer.jsx` and `pages/About.jsx`.

### Translations

`src/components/Language/translations/{en,fr}.json`, flat keys, currently 124 each and in sync. Keys starting with `///` are section comments. Keys are short and cryptic (`p1`, `e2`, `sk`, `a3`…): grep for the key before reusing or renaming one. Every user-facing string in components should go through `t()`, and every new key goes into both files.

`src/i18n.jsx` is initialized as a side effect of importing it in `components/Language/Language.jsx`. It is not imported in `main.jsx`. The language choice is local `useState` in each `Language` instance (footer and drawer) and is not persisted.

## SEO

- `baseURL` in `utils/index.jsx` is `https://www.essijunior.com`. Every canonical, `og:url`, sitemap and robots.txt URL uses `www`. Don't reintroduce the bare domain: it redirects, which makes a canonical pointing at it a mixed signal.
- `components/SEO/SEO.jsx` (react-helmet-async) sets title, description, author, canonical, Open Graph, Twitter and JSON-LD. Props: `title` (≤60 chars, "Topic – Essi Junior, …"), `description` (150–160 chars, ends with a call to action), `name`, `type` (`website` | `profile` | `article`), `link` (absolute), optional `image` (defaults to `ogImage`, the 1200×630 `public/og-image.jpg`), `imageAlt`, `breadcrumb` (emits a `BreadcrumbList`), `jsonLd` (one extra schema object). JSON-LD is serialized with `<` escaped. Every routed page, `/contact` included, renders one `<SEO>`.
- `index.html` holds the fallback tags non-JS crawlers see. Each one has `data-rh="true"` so Helmet replaces it in the browser instead of adding a duplicate. Keep that attribute on any static tag that Helmet also sets. There is deliberately no canonical in `index.html`, because it is served for every route.
- `index.html` also holds the site-wide `Person` + `WebSite` JSON-LD (`@id` `${baseURL}/#person`), **without** `data-rh`, so Helmet leaves it alone. Home adds a `ProfilePage` pointing at that `@id`.
- Headings: one `<h1>` per page. On home it is the hero name (`Typography as="h1"`). On other pages it is `PrimaryHeading level="h1"`, or the Contact title on `/contact`. Section titles are `h2`.
- `public/llms.txt` is a plain-text summary of bio, skills, experience, projects and links for AI tools. `public/robots.txt` explicitly allows the AI crawlers.
- The same facts (job title, skills, experience, social links, email) now live in the app, the `index.html` JSON-LD and `llms.txt`. Update all three when they change.

## Theming

`App.jsx` holds `theme` state, which starts as `darkTheme`; `toggleTheme` is passed down to the Navbar switches. The choice is not persisted and ignores `prefers-color-scheme`.

Theme values come in two kinds. Mixing them up is the usual bug:
- **Raw colors**, used in `style={{}}`: `theme.colors.{bg,text,navbar,navbarText,grey}`, `theme.experience.{cardBackground,cardText,cardDot,cardHeadingText}`.
- **Class names**, used in `className`: `theme.hero.gradient` (`black-gradient` / `primary-gradient`), `theme.hero.glass`, `theme.experience.{skillDot,links}`, `theme.skills.divider`, `theme.contact.{bg,bgPage}`, `theme.global.{subHeading,headingBox}`.

Branch on `theme.tag === 'light' | 'dark'` for one-off differences, which is the existing pattern. When you add a new themed value, add it to **both** theme objects with the same kind (color or class). Tailwind only generates classes it can see as literal strings, so a class you put in `theme.js` must appear in full there. `tailwind.config.js` scans `./src/**/*.{js,jsx}`, so it does.

## Visual language (current)

Keep new UI consistent with this unless asked to redesign:
- Brand: the logo kit and its rules are in `public/essi-junior-logo/` (read `essi-junior-logo-guide.pdf`). The navbar and loader use `logo-on-dark.svg` / `logo-on-light.svg` via `src/assets/logo/index.js`; keep the logo at least 30 px high.
- Colors follow the logo: Essi blue `#2566E8` (`primary`), cyan `#5EEAF7` (`secondary`), navy `#0D1224` (`navy`, dark background), deeper navy `#080B17` (dark navbar and footer), and the guide's blue shades 50–900 (`#EEF3FD` light background, `#D8E3FB`, `#ACC5F6`, `#81A6F2`, `#5185ED`, `#2055C1`, `#1B4396`, `#16306B`, `#111F43`). `tertiary #fbb863` (amber) stays for status and syntax accents (ping dots, stars, code strings), and `red #de3e39` / `green #078a65` still override Tailwind's palettes.
- `primary`/`secondary` are theme-aware CSS variables (`src/index.css`): `App.jsx` sets `<html data-theme>`, and in the light theme `secondary` becomes blue 400 `#5185ED`, because the guide forbids cyan on white (1.4:1). Tailwind reads the `--primary-rgb`/`--secondary-rgb` channels, so `bg-primary/30` works; plain CSS uses `var(--primary)`. Components that are dark in both themes (code cards, `GlowCard`) use a fixed `#5EEAF7` instead. White text needs blue 500 or darker.
- Type: Plus Jakarta Sans for body (`font-plus_jakarta_sans`), Space Mono for headings and "code" UI (`font-space_mono`). Both load from Google Fonts in `index.html`. All `h1`–`h6` are Space Mono globally.
- Section headings: `components/Headings/Primary.jsx` (big centered title + italic subtitle; `once` = animate on mount, not in view; `level="h1"` for a page's main title, default `h2` for sections; it adds `font-plus_jakarta_sans` so the heading keeps its non-Space-Mono look) and `Secondary.jsx` (pill label between two lines). Usually paired with `Overlays/PrimaryHeadingOverlay` (blurred blue-200 blob), `LineOverlay` and `SecondaryHeadingOverlay`.
- Signature motif: the "code editor card", meaning traffic-light dots, a gradient hairline and syntax-coloured spans (pink keywords, amber strings, cyan, orange). Used in `AboutObjectSnippet` and `ProjectsCard`.
- `Button` is a large circular "magnetic" button (follows the cursor with a spring) with a primary→secondary gradient. It renders a `<button>`, so wrap it in `<Link>` or `<a>` for navigation, as Hero and About do.
- `GlowCard` adds a conic-gradient border glow that follows the pointer. Each instance needs a **unique `identifier`**, because it queries the DOM by class.
- Breakpoints: Tailwind defaults plus `xs: 450px` and `web: 990px`. JS breakpoints via MUI `useMediaQuery` are inconsistent (700, 990, 1100px). The navbar switches to drawer mode below 1100px.
- Navbar is `fixed h-16`. Pages make room with top padding (`py-20`, `pt-16`).

## Gotchas

- `ContactBloc` and `Contact` decide between the home-section and `/contact` page variants by reading `window.location.pathname` into state, not from the router. Keep that in mind when you touch either.
- `components/ImageAlbum.jsx` injects a global `<style>` that defines `.gallery`, `.gallery-item` and `.sticky-wrapper`. `containers/About/about.css` also uses `.gallery` (nested, so it currently survives). Prefix new class names to avoid more collisions.
- `ProjectCard` (timeline, `/projects`) and `ProjectsCard` (code card, home) are different components with near-identical names.
- The site is client-rendered only (no prerender/SSR). Crawlers that don't run JS, including most AI crawlers, see only `index.html`'s static head and an empty `#root`.
- `public/sitemap.xml` and `public/llms.txt` carry hand-written dates (`lastmod`, "Last updated"). Bump them when content changes.
- `Contact.jsx`'s EmailJS error callback logs the error but never clears `loading` or shows a message.
- The deploy workflow passes no `VITE_*` env vars to `npm run build`. Unless they're provided some other way, the production contact form builds with undefined EmailJS ids. Check this before debugging "contact form doesn't send" anywhere other than in code.
- A full build emits a >500 kB chunk warning (three/MUI/pdf). This is expected.
- `src/assets/utilities/hero.svg` is the hero background (in `hero.css`); the `hero-pattern` Tailwind entry pointing at it is unused.

## Known issues / unused code

- `npm run lint` fails with 15 errors (`--max-warnings 0`): 9 `no-unused-vars`, 5 `react/prop-types` (on `SecondaryHeading`, `FloatingCard`, `PingIndicator`, `GlowCard` extra props…) and 1 `no-undef` for `__dirname` in `vite.config.js` (ESLint env lacks `node`; Vite itself handles it). Don't add new lint errors. Fix the existing ones only if asked.
- Unused exports and assets you may delete if a task touches them: `services`, the commented-out graphic-designer entries in `experiences` / `experiences_tech`, `capitalise`, `defaultLottieOptions`, `fadeIn`, `zoomIn`, `textVariants`, `cardHoverVariants`, the `recho` / `eCommerce` / `realEstate` images, and `wave_light.svg`.
- Accessibility gaps: the theme toggles and language flags are clickable `div`s and inputs without full labels, `ScrollToTop` is a clickable `div`, and there is no reduced-motion handling except inside `ImageAlbum`. Fix these in any component you're already changing.
