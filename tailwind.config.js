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
        // ProjectTile's "In progress" dot
        "pj-pulse": { "50%": { boxShadow: "0 0 0 6px rgba(251, 184, 99, 0)" } },
      },
      animation: {
        "ph-rise": "ph-rise 1s cubic-bezier(.22,.61,.36,1) both",
        "pj-pulse": "pj-pulse 2.4s ease-in-out infinite",
      },
      fontFamily:{
        space_mono: "var(--font-space_mono)",
        plus_jakarta_sans: "var(--font-plus_jakarta_sans)"
      }
    },
  },
  plugins: [],
}

