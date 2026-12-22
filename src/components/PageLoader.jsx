// REACT COMPONENTS
import { useTranslation } from "react-i18next";

// HOOKS
import { useTheme } from "styled-components";

// ASSETS
import { logoOnDark, logoOnLight } from "@/assets/logo";

// Shown while a page's code loads after a click (the Suspense fallback in AnimatedRoutes).
// The same screen, logo and line as the first-load veil in index.html, but with no
// percentage: there is no real progress to show. Themed like the veil: navy and yellow in the
// dark theme, the light background and Essi blue in the light one (no yellow on white).
// Rarely seen: App.jsx fetches every page's code once the first one is on screen.
const PageLoader = () => {
  const { t } = useTranslation();
  const theme = useTheme();
  const light = theme.tag === "light";

  return (
    <div
      role="status"
      className="flex h-dvh w-full flex-col items-center justify-center md:h-screen"
      style={{ backgroundColor: theme.colors.bg }}
    >
      <img
        src={light ? logoOnLight : logoOnDark}
        alt=""
        width={176}
        height={49}
        className="animate-veil-mark motion-reduce:animate-none"
      />
      <div className={`relative mt-10 h-[3px] w-44 overflow-hidden rounded-[3px] ${light ? "bg-navy/10" : "bg-white/10"}`}>
        <i
          className={`absolute inset-y-0 left-0 w-2/5 rounded-[inherit] animate-veil-sheen motion-reduce:animate-none
            ${light ? "bg-[#2566E8] shadow-[0_0_14px_rgba(37,102,232,.45)]" : "bg-[#FFDD4A] shadow-[0_0_14px_rgba(255,221,74,.6)]"}`}
        />
      </div>
      <p className={`m-0 mt-4 w-44 font-space_mono text-[11px] leading-none tracking-[.04em] ${light ? "text-navy/55" : "text-white/50"}`}>
        {t("ld_loading")}
      </p>
    </div>
  );
};

export default PageLoader;
