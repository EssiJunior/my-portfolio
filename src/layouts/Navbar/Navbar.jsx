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

// STYLE
import "./navbar.css";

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

/** Each letter in its own span, so hover can roll them one after another. */
const Letters = ({ text }) =>
  [...text].map((c, i) => (
    <span className="c" style={{ "--c": i }} key={i}>
      {c}
    </span>
  ));

const ThemeToggle = ({ onToggle, isLight, t }) => (
  <button
    type="button"
    className="ej-quick ej-theme"
    onClick={onToggle}
    aria-label={isLight ? t("theme_dark") : t("theme_light")}
    title={isLight ? t("theme_dark") : t("theme_light")}
  >
    {/* Shows the theme you would switch to. */}
    {isLight ? (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M20.2 14.6A8.4 8.4 0 0 1 9.4 3.8a8.4 8.4 0 1 0 10.8 10.8Z" />
      </svg>
    ) : (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="12" r="4.2" />
        <path d="M12 2.8v1.9M12 19.3v1.9M2.8 12h1.9M19.3 12h1.9M5.5 5.5l1.35 1.35M17.15 17.15l1.35 1.35M5.5 18.5l1.35-1.35M17.15 6.85l1.35-1.35" />
      </svg>
    )}
  </button>
);

const LanguageToggle = ({ i18n, t }) => {
  const current = (i18n.resolvedLanguage || i18n.language || "en").slice(0, 2);
  return (
    <div className="ej-quick ej-lang" role="group" aria-label={t("language")}>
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
        >
          {code.toUpperCase()}
        </button>
      ))}
    </div>
  );
};

Letters.propTypes = { text: PropTypes.string.isRequired };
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

  return (
    <>
      <header
        ref={headerRef}
        className={`ej-header${hidden && phase === "closed" ? " is-off" : ""}${scrolled ? " is-scrolled" : ""}`}
        style={{ color: theme.colors.text }}
      >
        <Link to="/" className="ej-logo" ref={logoRef}>
          <img
            src={isLight && !tone.logo ? logoOnLight : logoOnDark}
            alt="Essi Junior, home"
            loading="eager"
            height="36"
            width="130"
          />
        </Link>

        <div className="ej-actions" ref={actionsRef} style={tone.actions ? { color: "#fff" } : undefined}>
          <LanguageToggle i18n={i18n} t={t} />
          <ThemeToggle onToggle={themeToggler} isLight={isLight} t={t} />
          <button
            ref={burgerRef}
            type="button"
            className="ej-burger"
            aria-label={t("menu_open")}
            aria-expanded={open}
            aria-controls="ej-menu"
            onClick={openMenu}
          >
            <span />
            <span />
          </button>
        </div>
      </header>

      <nav
        id="ej-menu"
        ref={menuRef}
        className={`ej-menu${phase !== "closed" ? " on" : ""}${open ? " open" : ""}`}
        aria-label={t("menu_label")}
        aria-hidden={phase === "closed"}
        inert={phase === "closed" ? "" : undefined}
        data-lenis-prevent
      >
        <div className="menu-scrim" onClick={() => closeMenu()} />
        <div className="menu-lead" aria-hidden="true" />
        <button ref={closeRef} type="button" className="close" data-cursor-dark aria-label={t("menu_close")} onClick={() => closeMenu()} />
        <div className="menu-panel" data-cursor-dark>
          <div className="menu-top" aria-hidden="true" />
          <div className="menu-in">
            <div className="primary">
              {links.map((link, i) => {
                const here = link.path === pathname;
                return (
                  <Link
                    key={link.path}
                    to={link.path}
                    aria-label={link.label}
                    aria-current={here ? "page" : undefined}
                    className={here ? "is-here" : undefined}
                    style={{ "--i": i }}
                    data-cursor-icon={CURSOR_ICONS[link.path]}
                    onClick={() => { if (here) closeMenu(false); }}
                  >
                    <span className="n" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
                    <span className="w" aria-hidden="true">
                      <span className="w-in">
                        <span className="w-a"><Letters text={link.label} /></span>
                        <span className="w-b"><Letters text={link.label} /></span>
                      </span>
                    </span>
                    <svg className="ar" viewBox="0 0 16 16" aria-hidden="true">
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
