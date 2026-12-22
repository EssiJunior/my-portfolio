// Lifts the page veil that index.html puts over the page on first load.
// index.html draws it and creeps its loading line; this finishes the line once the page is
// ready (fonts and the images on screen), then pulls the sheet up off the page with a bowed,
// rimmed bottom edge while the page rises in underneath. Its colours follow the theme (CSS in
// index.html). Reduced motion: a fade.
import { animate } from "framer-motion";

const H = typeof document !== "undefined" ? document.documentElement : null;

// Cubic-bezier versions of the usual easing curves
const EASE = {
  quadInOut: [0.455, 0.03, 0.515, 0.955],
  quadIn: [0.55, 0.085, 0.68, 0.53],
  cubicIn: [0.55, 0.055, 0.675, 0.19],
  quartInOut: [0.77, 0, 0.175, 1],
  expoOut: [0.19, 1, 0.22, 1],
};

const wait = (ms) => new Promise((r) => setTimeout(r, Math.max(0, ms)));

// A 0 → 1 tween; resolves when done.
const tween = (duration, ease, onUpdate, delay = 0) =>
  new Promise((resolve) => {
    animate(0, 1, { duration, ease, delay, onUpdate, onComplete: resolve });
  });

// Fonts and the images the visitor will see first, so nothing pops in as the veil goes (1.2 s at most).
const ready = () => {
  const imgs = [...document.querySelectorAll("#root img")].filter((img) => {
    const r = img.getBoundingClientRect();
    return r.top < innerHeight * 1.1 && r.bottom > 0;
  });
  const decoded = imgs.map((img) => {
    img.loading = "eager";
    return img.decode ? img.decode().catch(() => {}) : Promise.resolve();
  });
  const fonts = document.fonts?.ready ?? Promise.resolve();
  return Promise.race([Promise.all([...decoded, fonts]), wait(1200)]);
};

// The sheet, in a 0–100 viewBox stretched over the screen. Its bottom edge rises from 100 to 0
// and sags in the middle like fabric being pulled up (most at mid-way, none at either end).
// The rim is a yellow band just below it: thin at the sides, twice as thick in the middle.
const sheetPath = (p) => {
  const y = 100 - 100 * p, bow = Math.sin(p * Math.PI) * 26;
  return `M0 0V${y}Q50 ${y + bow} 100 ${y}V0Z`;
};
const rimPath = (p) => {
  const y = 100 - 100 * p, bell = Math.sin(p * Math.PI), bow = bell * 26, t = bell * 1.3;
  return `M0 0V${y + t}Q50 ${y + bow + 3 * t} 100 ${y + t}V0Z`;
};

let lifting = null;

export function liftVeil() {
  if (lifting) return lifting; // StrictMode runs effects twice
  const S = window.ejVeil;
  const veil = document.getElementById("ej-veil");
  if (!S || !veil || !H.classList.contains("ej-veil")) {
    // No veil (or the failsafe already removed it): just release the page.
    H?.classList.remove("ej-veil", "ej-hold");
    return (lifting = Promise.resolve());
  }

  lifting = (async () => {
    const root = document.getElementById("root");
    const sheet = veil.querySelector(".ej-veil-sheet");
    const rim = veil.querySelector(".ej-veil-rim");
    const inner = veil.querySelector(".ej-veil-in");
    const mark = veil.querySelector(".ej-veil-mark");
    const bar = [veil.querySelector(".ej-veil-line"), veil.querySelector(".ej-veil-load")];
    const since = () => performance.now() - S.t0;

    // Long enough on screen to read as a moment, never longer than the page needs
    await Promise.all([ready(), wait(1300 - since())]);
    S.lifting = true;
    S.stop = true; // the creep in index.html

    const release = () => H.classList.remove("ej-hold"); // the page's entry animations start
    const done = () => {
      H.classList.remove("ej-veil", "ej-hold");
      veil.style.opacity = "";
      root.style.transform = "";
    };

    if (S.reduce) {
      release();
      await tween(0.4, "easeOut", (v) => (veil.style.opacity = String(1 - v)));
      return done();
    }

    veil.style.pointerEvents = "none";
    const rise = (from, duration) => {
      root.style.transform = `translate3d(0, ${from}vh, 0)`;
      return tween(duration, EASE.expoOut, (v) => {
        root.style.transform = `translate3d(0, ${(from * (1 - v)).toFixed(3)}vh, 0)`;
      });
    };
    const lift = (duration) =>
      tween(duration, EASE.quartInOut, (p) => {
        sheet.setAttribute("d", sheetPath(p));
        rim.setAttribute("d", rimPath(p));
      });
    const markOut = (y, duration, ease, delay) =>
      tween(duration, ease, (v) => {
        mark.style.opacity = String(1 - v);
        mark.style.transform = `translateY(${y * v}px)`;
      }, delay);

    const from = S.p;
    await Promise.all([
      // the line completes, then the bar fades and the mark lifts away
      tween(0.35, EASE.quadInOut, (v) => S.set(from + (1 - from) * v)),
      tween(0.35, EASE.quadIn, (v) => bar.forEach((el) => (el.style.opacity = String(1 - v))), 0.25),
      markOut(-18, 0.5, EASE.cubicIn, 0.3),
      wait(450).then(() => lift(1.1)),
      wait(670).then(() => { release(); return rise(16, 1.5); }),
    ]);
    inner.style.opacity = "0";
    done();
  })();

  return lifting;
}
