// REACT COMPONENTS IMPORTS
import { memo } from 'react'
import { useTheme } from 'styled-components'

// CUSTOMIZED COMPONENTS IMPORTS
import Contact from '@/components/Contact/Contact'

// UTILS
import { themeProps } from '@/utils/prop-types'

/*
 * The contact section (home) and the body of /contact: the form panel and the globe on the
 * same flat poster sheet as the hero (navy in the dark theme, Essi blue in the light one), with
 * the hero's dotted column rules behind them, on the same grid, so the lines run alike.
 * Both colours are dark, hence data-header-dark and data-cursor-dark in both themes.
 */
const TONES = {
  dark: { '--cb-bg': '#0D1224', '--cb-rule': 'rgba(255,255,255,.14)' },
  light: { '--cb-bg': '#2566E8', '--cb-rule': 'rgba(255,255,255,.34)' },
}

// The hero's column grid (containers/Hero), drawn as rules only.
const RULE = 'border-l-2 border-dotted border-[color:var(--cb-rule)]'

const ContactBloc = memo(function ContactBloc() {
  const theme = useTheme()

  return (
    <main
      className="relative isolate overflow-hidden bg-[var(--cb-bg)] text-white"
      style={TONES[theme.tag] || TONES.dark}
      data-header-dark=""
      data-cursor-dark=""
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 hidden px-12 web:grid web:grid-cols-[1fr_1fr_minmax(20rem,1.3fr)_1fr_1fr]"
      >
        <span />
        <span className={RULE} />
        <span className={RULE} />
        <span className={RULE} />
        <span className={RULE} />
      </div>
      <Contact theme={theme} />
    </main>
  )
})

ContactBloc.propTypes = themeProps;
export default ContactBloc
