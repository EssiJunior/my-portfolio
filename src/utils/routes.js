// Page components for the router, lazy-loaded but preloadable.
// Kept out of AnimatedRoutes.jsx so that file exports only components (React Fast Refresh).
import { lazy } from "react";

// lazyRoute = React.lazy that can be preloaded. Once a page's module has loaded, its
// lazy() resolves synchronously, so React renders it without suspending (no PageLoader).
const lazyRoute = (loader) => {
  let module;
  const preload = () => loader().then((m) => (module = m));
  const Page = lazy(() => (module ? { then: (resolve) => resolve(module) } : preload()));
  Page.preload = preload;
  return Page;
};

export const Home = lazyRoute(() => import("@/pages/Home"));
export const Experience = lazyRoute(() => import("@/pages/Experience"));
export const Contact = lazyRoute(() => import("@/pages/Contact"));
export const Resume = lazyRoute(() => import("@/pages/Resume"));
export const NotFound = lazyRoute(() => import("@/pages/NotFound"));
export const Projects = lazyRoute(() => import("@/pages/Projects"));
export const About = lazyRoute(() => import("@/pages/About"));

const pagesByPath = {
  "/": Home,
  "/experience": Experience,
  "/about": About,
  "/contact": Contact,
  "/projects": Projects,
  "/resume": Resume,
};

// After the first page is on screen (App.jsx): load the other pages' code while the browser is
// idle, so moving between pages never has to show PageLoader. Skipped when the visitor asks to save data.
export const preloadAllRoutes = () => {
  if (navigator.connection?.saveData) return;
  const run = () => Object.values(pagesByPath).forEach((page) => page.preload().catch(() => {}));
  if ("requestIdleCallback" in window) requestIdleCallback(run, { timeout: 4000 });
  else setTimeout(run, 1500);
};

// Called before the first render (main.jsx): with the page's code already loaded, React's
// first commit replaces the prerendered HTML with the real page directly, instead of
// blanking it to show PageLoader. Never rejects: on failure the normal lazy path takes over.
export const preloadRoute = (pathname) => {
  const page = pagesByPath[pathname.replace(/\/+$/, "") || "/"] ?? NotFound;
  return page.preload().catch(() => {});
};
