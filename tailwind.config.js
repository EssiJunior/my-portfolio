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
      fontFamily:{
        space_mono: "var(--font-space_mono)",
        plus_jakarta_sans: "var(--font-plus_jakarta_sans)"
      }
    },
  },
  plugins: [],
}

