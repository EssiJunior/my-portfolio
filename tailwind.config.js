/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Brand colours, theme-aware via CSS variables in src/index.css
        primary: "rgb(var(--primary-rgb) / <alpha-value>)",
        secondary: "rgb(var(--secondary-rgb) / <alpha-value>)",
        navy: "#0D1224",
        tertiary: "#fbb863",
        "red": "#de3e39",
        "green": "#078a65",
      },
      boxShadow: {
        card: "0px 35px 120px -15px #211e35",
      },
      screens: {
        xs: "450px",
        web: "990px"
      },
      backgroundImage: {
        "hero-pattern": "url('/src/assets/utilities/hero.svg')",
      },
      keyframes: {
        // PageHeadline: each line rises out of its mask
        "ph-rise": { from: { transform: "translate3d(0, 108%, 0)" }, to: { transform: "none" } },
        // Hero: the photo sticker drops onto the page
        "hr-drop": {
          from: { opacity: "0", transform: "translate3d(0,-36px,0) rotate(-16deg) scale(1.08)" },
          to: { opacity: "1", transform: "none" },
        },
        // Hero road: the stretch already covered draws in, then the "you are here" marker pops
        "hr-road": { from: { transform: "translateY(-50%) scaleX(0)" }, to: { transform: "translateY(-50%) scaleX(1)" } },
        "hr-pop": { "0%": { transform: "scale(0)" }, "70%": { transform: "scale(1.25)" }, "100%": { transform: "scale(1)" } },
        // ProjectTile's "In progress" dot
        "pj-pulse": { "50%": { boxShadow: "0 0 0 6px rgba(251, 184, 99, 0)" } },
        // PageLoader: a highlight runs along its line (same as the first-load veil in index.html)
        "veil-sheen": { from: { transform: "translateX(-100%)" }, to: { transform: "translateX(250%)" } },
        // PageLoader's mark comes into focus
        "veil-mark": { from: { opacity: "0", transform: "translateY(16px) scale(.94)", filter: "blur(8px)" } },
      },
      animation: {
        "ph-rise": "ph-rise 1s cubic-bezier(.22,.61,.36,1) both",
        "hr-drop": "hr-drop .9s cubic-bezier(.2,.8,.2,1) .35s both",
        "hr-road": "hr-road 1.3s cubic-bezier(.65,0,.35,1) .45s both",
        "hr-pop": "hr-pop .55s cubic-bezier(.2,.8,.2,1) 1.6s both",
        "pj-pulse": "pj-pulse 2.4s ease-in-out infinite",
        "veil-sheen": "veil-sheen 1.6s ease-in-out infinite",
        "veil-mark": "veil-mark 1.1s cubic-bezier(.2,.8,.2,1) .08s both",
      },
      fontFamily:{
        space_mono: "var(--font-space_mono)",
        plus_jakarta_sans: "var(--font-plus_jakarta_sans)"
      }
    },
  },
  plugins: [],
}

