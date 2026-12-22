// REACT COMPONENTS IMPORTS
import { memo, useCallback, useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useTheme } from "styled-components";
import { useLenis } from "lenis/react";
import PropTypes from "prop-types";

// PLUGIN (importing it initialises i18next)
import "@/i18n";

// ASSETS
import { logoOnDark, logoOnLight } from "@/assets/logo";

// UTILITIES
import { themeProps } from "@/utils/prop-types";
import { navlinks } from "@/utils";

// The icon the cursor shows over each menu link (see components/Cursor).
const CURSOR_ICONS = {
  "/": "home",
  "/about": "user",
  "/contact": "chat",
  "/experience": "case",
  "/projects": "grid",
  "/resume": "doc",
};

// How long the closing animation runs before the menu is hidden again (ms).
const CLOSE_MS = 1000;

// Easings of the menu: IN for sheets sliding, OUT for things settling.
const IN = "ease-[cubic-bezier(0.76,0,0.24,1)]";
const OUT = "ease-[cubic-bezier(0.19,1,0.22,1)]";
const FOCUS = "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-secondary";
// The two quick actions (language, theme): outlined pills in the text colour.
const QUICK = `h-10 rounded-full border border-[color:color-mix(in_srgb,currentColor_22%,transparent)] bg-transparent text-inherit
  transition-[border-color,background-color] duration-300 hover:border-[color:color-mix(in_srgb,currentColor_55%,transparent)]
  max-[759px]:h-9 ${FOCUS}`;

/** Each letter in its own span, so hover can roll them one after another (22 ms apart). */
const Letters = ({ text, className }) =>
  [...text].map((c, i) => (
    <span
      key={i}
      className={`inline-block whitespace-pre transition-transform duration-[550ms] motion-reduce:transition-none ${OUT} ${className}`}
      style={{ transitionDelay: `${i * 22}ms` }}
    >
      {c}
    </span>
  ));

const THEME_ICON = `h-[18px] w-[18px] fill-none stroke-current stroke-[1.7] [stroke-linecap:round] [stroke-linejoin:round]
  transition-transform duration-[600ms] group-hover/theme:-rotate-[25deg] motion-reduce:transition-none ${OUT}`;

const ThemeToggle = ({ onToggle, isLight, t }) => (
  <button
    type="button"
    className={`ej-theme group/theme grid w-10 place-items-center p-0 max-[759px]:w-9 ${QUICK}`}
    onClick={onToggle}
    aria-label={isLight ? t("theme_dark") : t("theme_light")}
    title={isLight ? t("theme_dark") : t("theme_light")}
  >
    {/* Shows the theme you would switch to. */}
    {isLight ? (
      <svg viewBox="0 0 24 24" aria-hidden="true" className={THEME_ICON}>
        <path d="M20.2 14.6A8.4 8.4 0 0 1 9.4 3.8a8.4 8.4 0 1 0 10.8 10.8Z" />
      </svg>
    ) : (
      <svg viewBox="0 0 24 24" aria-hidden="true" className={THEME_ICON}>
        <circle cx="12" cy="12" r="4.2" />
        <path d="M12 2.8v1.9M12 19.3v1.9M2.8 12h1.9M19.3 12h1.9M5.5 5.5l1.35 1.35M17.15 17.15l1.35 1.35M5.5 18.5l1.35-1.35M17.15 6.85l1.35-1.35" />
      </svg>
    )}
  </button>
);

const LanguageToggle = ({ i18n, t }) => {
  const current = (i18n.resolvedLanguage || i18n.language || "en").slice(0, 2);
  return (
    <div className={`ej-lang flex items-center gap-0.5 p-[3px] ${QUICK}`} role="group" aria-label={t("language")}>
      {[
        ["en", "English"],
        ["fr", "Français"],
      ].map(([code, name]) => (
        <button
          key={code}
          type="button"
          lang={code}
          aria-label={name}
          aria-pressed={current === code}
          onClick={() => i18n.changeLanguage(code)}
          className={`h-full min-w-9 rounded-full border-0 bg-transparent px-2 font-space_mono text-xs font-bold leading-none tracking-[0.04em]
            text-inherit opacity-60 transition-[background-color,color,opacity] duration-300 hover:opacity-100
            aria-pressed:bg-[#2566E8] aria-pressed:text-white aria-pressed:opacity-100
            max-[759px]:min-w-[30px] max-[759px]:px-1.5 max-[380px]:min-w-[26px] max-[380px]:px-1 max-[380px]:text-[11px] ${FOCUS}`}
        >
          {code.toUpperCase()}
        </button>
      ))}
    </div>
  );
};

Letters.propTypes = { text: PropTypes.string.isRequired, className: PropTypes.string };
ThemeToggle.propTypes = { onToggle: PropTypes.func, isLight: PropTypes.bool, t: PropTypes.func.isRequired };
LanguageToggle.propTypes = { i18n: PropTypes.object.isRequired, t: PropTypes.func.isRequired };

const Navbar = memo(function Navbar({ themeToggler }) {
  const theme = useTheme();
  const { t, i18n } = useTranslation();
  const { pathname } = useLocation();
  const lenis = useLenis();

  // closed -> on (rendered, off-screen) -> open (animated in), and back.
  const [phase, setPhase] = useState("closed");
  const open = phase === "open";
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  // Whether the logo / the actions currently sit over a dark area ([data-header-dark]).
  const [tone, setTone] = useState({ logo: false, actions: false });
  const isLight = theme.tag === "light";

  const headerRef = useRef(null);
  const logoRef = useRef(null);
  const actionsRef = useRef(null);
  const burgerRef = useRef(null);
  const closeRef = useRef(null);
  const menuRef = useRef(null);
  const timer = useRef(0);

  const links = [{ label: t("home"), path: "/" }, ...navlinks(t)];

  const openMenu = useCallback(() => {
    clearTimeout(timer.current);
    setPhase("on");
    // Two frames: let the closed state paint before the transition starts.
    requestAnimationFrame(() => requestAnimationFrame(() => setPhase("open")));
  }, []);

  const closeMenu = useCallback((returnFocus = true) => {
    setPhase((p) => (p === "closed" ? p : "on"));
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setPhase("closed"), CLOSE_MS);
    if (returnFocus) burgerRef.current?.focus({ preventScroll: true });
  }, []);

  useEffect(() => () => clearTimeout(timer.current), []);

  // Close when the route changes (a menu link was followed).
  useEffect(() => {
    closeMenu(false);
  }, [pathname, closeMenu]);

  // While open: lock scrolling, close on Escape, keep Tab inside the menu.
  useEffect(() => {
    if (!open) return;
    const html = document.documentElement;
    const gap = window.innerWidth - html.clientWidth;
    html.style.overflow = "hidden";
    if (gap > 0) html.style.paddingRight = `${gap}px`;
    lenis?.stop();
    closeRef.current?.focus({ preventScroll: true });
    // Tell the cursor what is under it now, and again once the panel has slid in.
    document.dispatchEvent(new Event("ej:menu"));
    const settled = setTimeout(() => document.dispatchEvent(new Event("ej:menu")), 1100);

    const onKey = (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        closeMenu();
      } else if (e.key === "Tab") {
        const items = [...menuRef.current.querySelectorAll("a[href], button")];
        const first = items[0], last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      clearTimeout(settled);
      document.removeEventListener("keydown", onKey);
      html.style.overflow = "";
      html.style.paddingRight = "";
      lenis?.start();
      document.dispatchEvent(new Event("ej:menu"));
    };
  }, [open, lenis, closeMenu]);

  // Hide the header while scrolling down, bring it back on the way up.
  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 40);
      if (y < 120) setHidden(false);
      else if (y > last + 4) setHidden(true);
      else if (y < last - 4) setHidden(false);
      last = y;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Like the reference header: over a dark section (the blue light-theme hero) the logo and
  // icons switch to their light versions. Only while the header is transparent (not scrolled).
  useEffect(() => {
    let raf = 0;
    const overDark = (el) => {
      const r = el?.getBoundingClientRect();
      if (!r) return false;
      const below = document
        .elementsFromPoint(r.left + r.width / 2, r.top + r.height / 2)
        .find((node) => !headerRef.current?.contains(node));
      return !!below?.closest("[data-header-dark]");
    };
    const measure = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const dark = isLight && !scrolled;
        const next = { logo: dark && overDark(logoRef.current), actions: dark && overDark(actionsRef.current) };
        setTone((prev) => (prev.logo === next.logo && prev.actions === next.actions ? prev : next));
      });
    };
    measure();
    // Pages load lazily and animate in, so look again once they have settled.
    const timers = [300, 1200].map((ms) => setTimeout(measure, ms));
    window.addEventListener("scroll", measure, { passive: true });
    window.addEventListener("resize", measure);
    return () => {
      cancelAnimationFrame(raf);
      timers.forEach(clearTimeout);
      window.removeEventListener("scroll", measure);
      window.removeEventListener("resize", measure);
    };
  }, [isLight, scrolled, pathname]);

  const off = hidden && phase === "closed";
  const on = phase !== "closed";
  // The burger's close button: an X whose two bars turn a further quarter on hover.
  const bar = `absolute left-[13px] top-[calc(50%-1px)] h-0.5 w-[18px] rounded-sm bg-[#F5F6F7] transition-transform duration-500 ${OUT}`;
  // Menu sheets (the yellow lead and the navy panel) slide in from the right edge.
  const sheet = `absolute inset-y-0 right-0 w-[min(580px,100vw)] will-change-transform transition-transform motion-reduce:transition-none ${IN}`;

  return (
    <>
      {/* Fixed and transparent; hides while scrolling down, gets a frosted band once scrolled. */}
      <header
        ref={headerRef}
        className={`ej-header pointer-events-none fixed inset-x-0 top-0 z-[1000] flex items-center justify-between px-[calc(18px+3.5vw)]
          transition-[transform,padding,background-color,box-shadow] motion-reduce:transition-none max-[759px]:px-5 [&>*]:pointer-events-auto
          ${off ? "-translate-y-[110%] duration-[400ms] ease-[cubic-bezier(0.4,0,0.6,1)]" : "duration-500 ease-[cubic-bezier(0.2,0.8,0.2,1)]"}
          ${scrolled
            ? `py-3 backdrop-blur-[18px] backdrop-saturate-[1.8] ${isLight
              ? "bg-[#F5F6F7]/80 shadow-[0_1px_0_rgba(13,18,36,.06)]"
              : "bg-[#0D1224]/[.78] shadow-[0_1px_0_rgba(255,255,255,.06)]"}`
            : "py-[22px] max-[759px]:py-3.5"}`}
        style={{ color: theme.colors.text }}
      >
        <Link to="/" className="ej-logo block h-9 w-auto max-[759px]:h-8 max-[380px]:h-[30px]" ref={logoRef}>
          <img
            src={isLight && !tone.logo ? logoOnLight : logoOnDark}
            alt="Essi Junior, home"
            loading="eager"
            height="36"
            width="130"
            className="block h-full w-auto"
          />
        </Link>

        <div className="ej-actions flex items-center gap-2.5 max-[759px]:gap-1.5" ref={actionsRef} style={tone.actions ? { color: "#fff" } : undefined}>
          <LanguageToggle i18n={i18n} t={t} />
          <ThemeToggle onToggle={themeToggler} isLight={isLight} t={t} />
          <button
            ref={burgerRef}
            type="button"
            className={`ej-burger group/burger relative -mr-1.5 ml-1.5 flex flex-col gap-1.5 border-0 bg-transparent p-1.5
              before:absolute before:-inset-x-2 before:-inset-y-[11px] before:content-[''] ${FOCUS}`}
            aria-label={t("menu_open")}
            aria-expanded={open}
            aria-controls="ej-menu"
            onClick={openMenu}
          >
            {/* Two lines; the lower one shortens on hover. Its ::before is a larger hit area. */}
            <span className="block h-0.5 w-[30px] rounded-sm bg-current transition-transform duration-300" />
            <span className="block h-0.5 w-[30px] rounded-sm bg-current transition-transform duration-300 group-hover/burger:-translate-x-2 group-hover/burger:scale-x-[.6]" />
          </button>
        </div>
      </header>

      <nav
        id="ej-menu"
        ref={menuRef}
        className={`fixed inset-0 z-[1300] overflow-hidden [--mf:clamp(30px,4vh,46px)] max-[560px]:[--mf:clamp(28px,min(4.4vh,8.2vw),34px)]
          ${on ? "visible pointer-events-auto" : "invisible pointer-events-none"}`}
        aria-label={t("menu_label")}
        aria-hidden={phase === "closed"}
        inert={phase === "closed" ? "" : undefined}
        data-lenis-prevent
      >
        <div
          className={`absolute inset-0 bg-[#080B17]/50 backdrop-blur-[6px] transition-opacity motion-reduce:transition-none
            ${open ? "opacity-100 duration-[800ms]" : "opacity-0 delay-100 duration-[600ms]"}`}
          onClick={() => closeMenu()}
        />
        {/* A sheet of accent colour slides in just ahead of the panel. */}
        <div
          aria-hidden="true"
          className={`${sheet} bg-[#FFDD4A] ${open ? "translate-x-0 duration-[800ms]" : "translate-x-[101%] delay-[120ms] duration-700"}`}
        />
        <button
          ref={closeRef}
          type="button"
          data-cursor-dark
          aria-label={t("menu_close")}
          onClick={() => closeMenu()}
          className={`group/close absolute right-[calc(10px+3.5vw)] top-5 z-[2] h-[46px] w-[46px] rounded-full border border-[#F5F6F7]/[.42] bg-transparent p-0
            transition-[transform,border-color] hover:border-[#F5F6F7] focus-visible:border-[#F5F6F7] motion-reduce:transition-none
            max-[820px]:right-4 max-[820px]:top-3.5 ${FOCUS}
            ${open
              ? "rotate-0 scale-100 [transition-delay:.55s,0s] [transition-duration:.9s,.3s] [transition-timing-function:cubic-bezier(0.19,1,0.22,1),ease]"
              : "-rotate-90 scale-0 [transition-duration:.4s,.3s] [transition-timing-function:cubic-bezier(0.76,0,0.24,1),ease]"}`}
        >
          <span aria-hidden="true" className={`${bar} rotate-45 group-hover/close:rotate-[135deg] group-focus-visible/close:rotate-[135deg]`} />
          <span aria-hidden="true" className={`${bar} -rotate-45 group-hover/close:rotate-45 group-focus-visible/close:rotate-45`} />
        </button>
        <div
          data-cursor-dark
          className={`${sheet} flex flex-col overflow-y-auto overflow-x-hidden bg-[#080B17] px-12 pb-9 pt-[30px] text-[#F5F6F7]
            max-[820px]:px-4 max-[820px]:pb-7 max-[820px]:pt-5
            ${open ? "translate-x-0 delay-[140ms] duration-[900ms]" : "translate-x-[101%] duration-700"}`}
        >
          <div className="min-h-12" aria-hidden="true" />
          <div className="relative flex flex-1 flex-col justify-center pb-6 pt-[22px] max-[560px]:justify-start">
            {/* Hovering or focusing one link dims the others. */}
            <div className="primary group/list flex flex-col">
              {links.map((link, i) => {
                const here = link.path === pathname;
                return (
                  <Link
                    key={link.path}
                    to={link.path}
                    aria-label={link.label}
                    aria-current={here ? "page" : undefined}
                    style={{ "--i": i }}
                    data-cursor-icon={CURSOR_ICONS[link.path]}
                    onClick={() => { if (here) closeMenu(false); }}
                    className="group/link relative grid grid-cols-[30px_1fr_auto] items-end gap-x-2.5 pb-[calc(var(--mf)*.66)] pt-[calc(var(--mf)*.48)]
                      font-plus_jakarta_sans text-[length:var(--mf)] font-medium leading-none tracking-[-0.03em] text-[#F5F6F7] hover:text-[#F5F6F7] focus-visible:outline-none
                      max-[560px]:grid-cols-[20px_1fr_auto] max-[560px]:gap-0 max-[560px]:pb-[calc(var(--mf)*.76)] max-[560px]:pt-[calc(var(--mf)*.56)]"
                  >
                    <span
                      aria-hidden="true"
                      className={`pb-[.1em] font-space_mono text-xs leading-none tracking-[0.02em] text-[#F5F6F7]/50 transition-opacity motion-reduce:transition-none
                        max-[560px]:text-[10px] ${open ? "opacity-100 duration-[800ms] ease-[ease] [transition-delay:calc(.6s+var(--i)*.07s)]" : "opacity-0 duration-300"}`}
                    >
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    {/* The word rises into view when the menu opens... */}
                    <span aria-hidden="true" className="relative -mb-[.14em] -mt-[.06em] block overflow-hidden whitespace-nowrap pb-[.14em] pt-[.06em]">
                      <span className={`block transition-transform motion-reduce:transition-none ${open
                        ? `translate-y-0 duration-[1150ms] ${OUT} [transition-delay:calc(.38s+var(--i)*.07s)]`
                        : `translate-y-[135%] duration-[450ms] ${IN}`}`}>
                        {/* ...and on hover its letters roll up, one after another, into an accent copy. */}
                        <span className={`block transition-opacity duration-[450ms]
                          group-has-[a:hover]/list:opacity-[.32] group-has-[a:focus-visible]/list:opacity-[.32]
                          group-hover/link:!opacity-100 group-focus-visible/link:!opacity-100 ${here ? "text-[#FFDD4A]" : ""}`}>
                          <Letters text={link.label} className="group-hover/link:-translate-y-[135%] group-focus-visible/link:-translate-y-[135%]" />
                        </span>
                        <span className="absolute left-0 top-0 block text-[#FFDD4A]">
                          <Letters text={link.label} className="translate-y-[135%] group-hover/link:translate-y-0 group-focus-visible/link:translate-y-0" />
                        </span>
                      </span>
                    </span>
                    <svg
                      viewBox="0 0 16 16"
                      aria-hidden="true"
                      className={`mb-[.3em] h-4 w-4 fill-none stroke-[1.8] [stroke-linecap:round] [stroke-linejoin:round]
                        transition-[opacity,transform,stroke] [transition-timing-function:ease,cubic-bezier(0.19,1,0.22,1),ease] motion-reduce:transition-none
                        group-hover/link:translate-x-[3px] group-hover/link:-translate-y-[3px] group-hover/link:stroke-[#FFDD4A]
                        group-focus-visible/link:translate-x-[3px] group-focus-visible/link:-translate-y-[3px] group-focus-visible/link:stroke-[#FFDD4A]
                        max-[560px]:h-[13px] max-[560px]:w-[13px]
                        ${here ? "stroke-[#FFDD4A]" : "stroke-[color:rgba(245,246,247,.62)]"}
                        ${open
                          ? "opacity-100 [transition-delay:calc(.65s+var(--i)*.07s),0s,0s] [transition-duration:.8s,.5s,.3s]"
                          : "opacity-0 [transition-duration:.3s,.5s,.3s]"}`}
                    >
                      <path d="M4.5 11.5l7-7M5.5 4.5h6v6" />
                    </svg>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      </nav>
    </>
  );
});

Navbar.propTypes = themeProps;
export default Navbar;
