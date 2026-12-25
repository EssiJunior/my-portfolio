// REACT COMPONENTS IMPORTS
import { memo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useTheme } from "styled-components";
import { motion, useReducedMotion } from "framer-motion";
import PropTypes from "prop-types";

// CUSTOMIZED COMPONENTS
import Letters from "@/components/Letters";

// UTILITIES
import { themeProps } from "@/utils/prop-types";

// ASSETS
import { ArrowOutward } from "@mui/icons-material";
import { hero } from "@/assets/profile";

/*
 * The home hero, as a poster: five columns ruled with dotted lines, the services at their feet
 * and the career span (2021 to this year) running up two of them. In the middle, a block of small
 * print sits under a photo of Essi (assets/profile/hero.webp, 3:4) stuck on like a polaroid: drag it away (or press it) to read.
 * A heavy rule, then the page's h1 in two big lines, with the contact link at the end.
 *
 * Colours are CSS variables per theme (navy with yellow in the dark theme, Essi blue with navy
 * in the light one). data-header-dark: the hero is dark in both themes, so the header keeps its
 * light logo and icons over it.
 */
const TONES = {
  dark: {
    "--hr-bg": "#0D1224",
    "--hr-ink": "#FFFFFF",
    "--hr-soft": "rgba(255,255,255,.62)",
    "--hr-rule": "rgba(255,255,255,.26)",
    "--hr-cta": "#FFDD4A",
    "--hr-cta-ink": "#0D1224",
  },
  light: {
    "--hr-bg": "#2566E8",
    "--hr-ink": "#FFFFFF",
    "--hr-soft": "rgba(255,255,255,.82)",
    "--hr-rule": "rgba(255,255,255,.42)",
    "--hr-cta": "#0D1224",
    "--hr-cta-ink": "#FFFFFF",
  },
};

const START_YEAR = 2021;

// Holds its mount animations while the first-load veil is down (html.ej-hold, see utils/veil.js).
const HOLD = "[.ej-hold_&]:[animation-play-state:paused] motion-reduce:animate-none";

// A cell of the column grid: dotted rule on its left (but the first), a year on top, a service below.
const Column = ({ first = false, year, label }) => (
  <div
    className={`hidden min-h-0 flex-col justify-between px-3 pb-4 pt-2 web:flex ${
      first ? "" : "border-l-2 border-dotted border-[color:var(--hr-rule)]"
    }`}
  >
    {year ? (
      <span
        aria-hidden="true"
        className="self-start font-space_mono text-sm tracking-[.08em] text-[color:var(--hr-soft)] [writing-mode:vertical-rl] rotate-180"
      >
        {year}
      </span>
    ) : (
      <span />
    )}
    {label ? <span className="text-[15px] leading-tight text-[color:var(--hr-soft)]">{label}</span> : <span />}
  </div>
);

Column.propTypes = {
  first: PropTypes.bool,
  year: PropTypes.number,
  label: PropTypes.string,
};

// Where Essi is heading, drawn as a road in the hero's own line language: the stretch already
// covered is solid (like the heavy rule), the road ahead dotted (like the column rules), and a
// yellow marker shows where he is now. The solid stretch draws in once, with the headline.
const ROAD_AT = "62%";

const Road = ({ t }) => (
  <div className="w-full max-w-[30rem] web:w-[clamp(18rem,24vw,22rem)]">
    <p className="sr-only">{t("hr_road_sr")}</p>
    <div aria-hidden="true">
      <div className="flex items-end justify-between gap-6 font-plus_jakarta_sans text-[clamp(1.05rem,1.35vw,1.3rem)] font-bold leading-tight tracking-[-0.01em] text-[color:var(--hr-ink)]">
        <span>{t("hr_road_from")}</span>
        <span className="text-right">{t("hr_road_to")}</span>
      </div>

      <div className="relative mt-3 h-5">
        {/* done: solid, from the first stop to the marker */}
        <span
          className={`absolute left-1.5 top-1/2 h-[3px] -translate-y-1/2 origin-left bg-[var(--hr-ink)] animate-hr-road ${HOLD}`}
          style={{ width: `calc(${ROAD_AT} - .375rem)` }}
        />
        {/* ahead: dotted, from the marker to the last stop */}
        <span
          className="absolute right-2 top-1/2 -translate-y-1/2 border-t-[3px] border-dotted border-[color:var(--hr-ink)] opacity-70"
          style={{ left: ROAD_AT }}
        />
        <span className="absolute left-0 top-1/2 h-3 w-3 -translate-y-1/2 rounded-full bg-[var(--hr-ink)]" />
        <span className="absolute right-0 top-1/2 h-4 w-4 -translate-y-1/2 rounded-full border-[3px] border-[color:var(--hr-ink)] bg-[var(--hr-bg)]" />
        {/* you are here */}
        <span className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2" style={{ left: ROAD_AT }}>
          <span className={`relative block h-5 w-5 animate-hr-pop ${HOLD}`}>
            <span className="absolute inset-0 rounded-full bg-[#FFDD4A] opacity-60 motion-safe:animate-ping [.ej-hold_&]:[animation-play-state:paused] motion-reduce:hidden" />
            <span className="absolute inset-0 rounded-full border-[3px] border-[color:var(--hr-bg)] bg-[#FFDD4A]" />
          </span>
        </span>
      </div>

      <div className="mt-2 flex justify-between font-space_mono text-[13px] text-[color:var(--hr-soft)]">
        <span>{t("hr_road_now")}</span>
        <span>{t("hr_road_next")}</span>
      </div>
    </div>
  </div>
);

Road.propTypes = { t: PropTypes.func.isRequired };

const Hero = memo(function Hero() {
  const theme = useTheme();
  const { t } = useTranslation();
  const reduce = useReducedMotion();
  const sectionRef = useRef(null);
  const dragged = useRef(false);
  const [moved, setMoved] = useState(false);

  const services = [t("hr_s1"), t("hr_s2"), t("hr_s3"), t("hr_s4")];
  const thisYear = new Date().getFullYear();

  // A press moves the photo aside (or back); a drag leaves it where it was dropped.
  const onPress = () => {
    if (dragged.current) return;
    setMoved((m) => !m);
  };

  return (
    <section
      ref={sectionRef}
      className="relative flex min-h-[100svh] flex-col overflow-hidden bg-[var(--hr-bg)] px-5 pb-6 pt-24 text-[color:var(--hr-ink)] sm:px-8 web:px-12 web:pb-8 web:pt-24"
      style={TONES[theme.tag] || TONES.dark}
      data-header-dark=""
      data-cursor-dark=""
    >
      {/* The column grid: on wide screens, five ruled columns with the small print in the middle */}
      <div className="grid flex-1 grid-cols-1 web:grid-cols-[1fr_1fr_minmax(20rem,1.3fr)_1fr_1fr]">
        <Column first label={services[0]} />
        <Column year={START_YEAR} label={services[1]} />

        <div className="flex items-center justify-center border-dotted border-[color:var(--hr-rule)] py-10 web:border-l-2 web:px-6 web:py-6">
          <div className="relative w-full max-w-[20rem]">
            <p className="text-justify font-space_mono text-[11.5px] uppercase leading-[1.6] tracking-[.02em] [hyphens:auto]">
              {t("hr_note")}
            </p>

            {/* The sticker. Its wrapper drops it in once; framer-motion owns the button's own transform. */}
            <div className={`pointer-events-none absolute inset-0 flex items-center justify-center animate-hr-drop ${HOLD}`}>
              <motion.button
                type="button"
                aria-label={t("hr_move")}
                aria-pressed={moved}
                onClick={onPress}
                onPointerDown={() => (dragged.current = false)}
                onDragStart={() => (dragged.current = true)}
                drag
                dragConstraints={sectionRef}
                dragElastic={0.12}
                dragMomentum={false}
                initial={false}
                animate={moved ? { x: "92%", y: "18%", rotate: 9 } : { x: 0, y: 0, rotate: -5 }}
                transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 170, damping: 20 }}
                whileHover={reduce ? undefined : { scale: 1.03 }}
                whileDrag={{ scale: 1.06, cursor: "grabbing" }}
                className="group/sticker pointer-events-auto relative w-[11.5rem] cursor-grab touch-none bg-white p-2.5 pb-9 shadow-[0_22px_45px_-14px_rgba(0,0,0,.6)] outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FFDD4A] sm:w-[13rem]"
              >
                <img
                  src={hero}
                  alt=""
                  width="600"
                  height="800"
                  fetchPriority="high"
                  decoding="async"
                  draggable="false"
                  className="block aspect-[3/4] w-full select-none object-cover"
                />
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 -rotate-[4deg] whitespace-nowrap bg-[#FFDD4A] px-3 py-1 font-space_mono text-[11px] font-bold text-[#0D1224] shadow-[0_2px_6px_rgba(0,0,0,.25)]">
                  {moved ? t("hr_back") : t("hr_tape")}
                </span>
              </motion.button>
            </div>
          </div>
        </div>

        <Column label={services[2]} />
        <Column year={thisYear} label={services[3]} />

        {/* Small screens: the services as a list under the small print */}
        <ul className="grid grid-cols-2 border-t-2 border-dotted border-[color:var(--hr-rule)] web:hidden">
          {services.map((s, i) => (
            <li
              key={s}
              className={`px-1 py-3 text-sm text-[color:var(--hr-soft)] ${i % 2 ? "border-l-2 border-dotted border-[color:var(--hr-rule)] pl-3" : ""}`}
            >
              {s}
            </li>
          ))}
        </ul>
      </div>

      <div aria-hidden="true" className="h-1.5 w-full bg-[var(--hr-ink)] web:h-2" />

      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-7 pt-4 web:pt-5">
        <h1 className="m-0 font-plus_jakarta_sans text-[clamp(2.5rem,5.6vw,6.75rem)] font-extrabold leading-[1.02] tracking-[-0.045em] text-[color:var(--hr-ink)]">
          <span className="block overflow-hidden pb-[.06em]">
            <span className={`block animate-ph-rise ${HOLD}`}>{t("hr_l1")}</span>
          </span>
          <span className="block overflow-hidden pb-[.06em]">
            <span className={`block animate-ph-rise [animation-delay:.12s] ${HOLD}`}>{t("hr_l2")}</span>
          </span>
        </h1>

        <div className="flex w-full flex-col items-start gap-7 pb-[clamp(.9rem,1.4vw,1.6rem)] web:w-auto">
        <Road t={t} />

        <Link
          to="/contact"
          className="group/cta inline-flex flex-none items-stretch bg-[var(--hr-cta)] !text-base !font-bold text-[color:var(--hr-cta-ink)] hover:!text-[color:var(--hr-cta-ink)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FFDD4A] web:!text-lg"
        >
          <span className="flex items-center px-5 py-4 font-space_mono web:px-7 web:py-5">
            {/* One line tall and clipped: the word rolls out upward while its copy rolls in from below */}
            <span className="relative block overflow-hidden pb-[.12em] leading-[1.15]">
              <span className="block" aria-hidden="true">
                <Letters text={t("contactMe")} className="group-hover/cta:-translate-y-[135%] group-focus-visible/cta:-translate-y-[135%]" />
              </span>
              <span className="absolute left-0 top-0 block" aria-hidden="true">
                <Letters text={t("contactMe")} className="translate-y-[135%] group-hover/cta:translate-y-0 group-focus-visible/cta:translate-y-0" />
              </span>
              <span className="sr-only">{t("contactMe")}</span>
            </span>
          </span>
          <span
            aria-hidden="true"
            className="grid w-14 place-items-center border-l-2 border-[color:var(--hr-bg)] web:w-16"
          >
            <ArrowOutward className="transition-transform duration-300 group-hover/cta:rotate-45 motion-reduce:transition-none" />
          </span>
        </Link>
        </div>
      </div>
    </section>
  );
});

Hero.propTypes = themeProps;
export default Hero;
