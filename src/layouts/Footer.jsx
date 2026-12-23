// REACT COMPONENTS
import { memo, useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { NavLink } from 'react-router-dom'
import { useInView, useReducedMotion } from 'framer-motion'
import { useLenis } from 'lenis/react'
import { useTheme } from 'styled-components'
import PropTypes from 'prop-types'

// UTILITIES
import { themeProps } from '@/utils/prop-types';
import { social } from '@/utils/utilities';
import { navlinks } from '@/utils'

/*
 * The footer, as the page's closing poster: a sheet under a heavy rule, with the brand icon hanging
 * from it on a tab (it takes you back to the top).
 * Three columns ruled with dotted lines: how to reach Essi, then a line that decodes like code
 * when it comes into view; under a dotted rule, the pages in brackets, the socials and ©.
 * The name closes it, so big that the bottom of the page crops it.
 *
 * Themed through the --ft-* variables in TONES: deep navy with yellow in the dark theme (and
 * data-cursor-dark / data-header-dark there), light blue with navy and Essi blue in the light one.
 */

const TONES = {
    dark: {
        vars: {
            '--ft-bg': '#080B17', '--ft-ink': '#FFFFFF', '--ft-soft': 'rgba(255,255,255,.7)',
            '--ft-rule': 'rgba(255,255,255,.28)', '--ft-accent': '#FFDD4A', '--ft-tab': '#FFDD4A', '--ft-mark': '#FFFFFF',
        },
        icon: '/essi-junior-logo/svg/icon-navy.svg',
    },
    light: {
        vars: {
            '--ft-bg': '#D8E3FB', '--ft-ink': '#0D1224', '--ft-soft': 'rgba(13,18,36,.72)',
            '--ft-rule': 'rgba(13,18,36,.3)', '--ft-accent': '#2055C1', '--ft-tab': '#0D1224', '--ft-mark': '#2566E8',
        },
        icon: '/essi-junior-logo/svg/icon-blue.svg',
    },
}

const EMAIL = 'dev@essijunior.com'
const PHONE = '+237 690 74 37 37'
const PHONE_LINK = 'tel:+237690743737'

// The column grid, shared by the upper and lower bands so their dotted rules line up.
const COLS = 'grid grid-cols-1 md:grid-cols-[1fr_minmax(17rem,1.15fr)_1fr]'
const RULE_L = 'md:border-l-2 md:border-dotted md:border-[color:var(--ft-rule)]'

// Links: index.css styles every <a> (13 px, 600, hover colour), so these beat it.
const LINK = '!text-[15px] !font-medium text-[color:var(--ft-ink)] hover:!text-[color:var(--ft-accent)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[color:var(--ft-accent)] aria-[current=page]:!text-[color:var(--ft-accent)] hover:!underline aria-[current=page]:!underline underline-offset-4'

const GLYPHS = '{}[]<>/=;01_#*+'

// Writes `text` out of random code glyphs, left to right, once `run` turns true.
function useDecode(text, run) {
    const reduce = useReducedMotion()
    const [out, setOut] = useState(text)
    useEffect(() => {
        if (!run || reduce) { setOut(text); return }
        let frame = 0
        const id = setInterval(() => {
            frame += 1
            const done = Math.floor(frame / 1.5)
            setOut([...text].map((c, i) => (i < done || c === ' ' ? c : GLYPHS[(Math.random() * GLYPHS.length) | 0])).join(''))
            if (done >= text.length) clearInterval(id)
        }, 32)
        return () => clearInterval(id)
    }, [text, run, reduce])
    return out
}

// "[ label ]": the brackets are drawing, not text.
const Bracketed = ({ children }) => (
    <>
        <span aria-hidden="true">[&nbsp;</span>{children}<span aria-hidden="true">&nbsp;]</span>
    </>
)

Bracketed.propTypes = { children: PropTypes.node }

const Footer = memo(function Footer() {
    const { t } = useTranslation()
    const theme = useTheme()
    const tone = TONES[theme.tag] || TONES.dark
    const dark = theme.tag !== 'light'
    const lenis = useLenis()
    const reduce = useReducedMotion()
    const lineRef = useRef(null)
    const inView = useInView(lineRef, { once: true, amount: 0.8 })
    const line = useDecode(t('ft_line'), inView)
    const year = new Date().getFullYear()

    const toTop = () => {
        if (lenis) lenis.scrollTo(0, { immediate: !!reduce, duration: 1.6 })
        else window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' })
    }

    return (
        <footer
            className="relative flex min-h-[100svh] flex-col overflow-hidden bg-[var(--ft-bg)] text-[color:var(--ft-ink)]"
            style={tone.vars}
            data-cursor-dark={dark ? '' : undefined}
            data-header-dark={dark ? '' : undefined}
        >
            <div aria-hidden="true" className="h-1.5 w-full bg-[var(--ft-ink)] md:h-2" />

            <button
                type="button"
                onClick={toTop}
                aria-label={t('ft_top')}
                title={t('ft_top')}
                className="group/top absolute left-1/2 top-1.5 z-10 grid h-16 w-24 -translate-x-1/2 place-items-center border-2 border-t-0 border-[color:var(--ft-ink)] bg-[var(--ft-tab)] outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[color:var(--ft-accent)] md:top-2 md:h-[4.5rem] md:w-28"
            >
                <img
                    src={tone.icon}
                    alt=""
                    width="44"
                    height="44"
                    loading="lazy"
                    className="h-11 w-11 transition-transform duration-500 ease-[cubic-bezier(.2,.8,.2,1)] group-hover/top:-translate-y-1 group-hover/top:-rotate-12 motion-reduce:transition-none"
                />
            </button>

            {/* Upper band: contact on the left, the decoding line on the right */}
            <div className={`${COLS} flex-1 px-5 sm:px-8 md:px-12`}>
                <div className="flex flex-col justify-center gap-2 pb-10 pt-28 md:pb-12 md:pr-8 md:pt-32">
                    <a href={`mailto:${EMAIL}`} className={`${LINK} w-fit !text-[clamp(1.4rem,2.2vw,2rem)] !font-bold tracking-[-0.02em]`}>
                        {EMAIL}
                    </a>
                    <a href={PHONE_LINK} className={`${LINK} w-fit !text-[clamp(1.1rem,1.5vw,1.35rem)]`}>
                        {PHONE}
                    </a>
                </div>
                <div className={`hidden md:block ${RULE_L}`} />
                <div className={`flex items-center pb-10 md:justify-center md:px-8 md:pb-12 md:pt-32 ${RULE_L}`}>
                    <p ref={lineRef} className="m-0 font-space_mono text-[15px] leading-relaxed text-[color:var(--ft-soft)]" aria-label={t('ft_line')}>
                        <span aria-hidden="true">{line}</span>
                    </p>
                </div>
            </div>

            <div aria-hidden="true" className="mx-5 border-t-2 border-dotted border-[color:var(--ft-rule)] sm:mx-8 md:mx-12" />

            {/* Lower band: ©, the pages, the socials. The name sits under it all. */}
            <div className={`${COLS} px-5 pb-[clamp(6rem,15vw,13rem)] sm:px-8 md:px-12`}>
                <p className="order-3 m-0 py-4 text-sm text-[color:var(--ft-soft)] md:order-none md:pr-8">© {year} Essi Junior</p>
                <nav aria-label={t('ft_pages')} className={`py-4 md:px-4 ${RULE_L}`}>
                    <ul className="m-0 flex list-none flex-wrap gap-x-5 gap-y-2 p-0 md:justify-center md:gap-x-4">
                        {navlinks(t).map((l) => (
                            <li key={l.path}>
                                <NavLink to={l.path} className={LINK}>
                                    <Bracketed>{l.label}</Bracketed>
                                </NavLink>
                            </li>
                        ))}
                    </ul>
                </nav>
                <ul className={`m-0 flex list-none flex-wrap gap-x-6 gap-y-2 p-0 py-4 md:justify-end md:pl-8 ${RULE_L}`}>
                    {social.map((s) => (
                        <li key={s.name}>
                            <a href={s.link} target="_blank" rel="noreferrer" className={LINK}>
                                <Bracketed>{s.name.replace(/\s*\(.*\)/, '')}</Bracketed>
                            </a>
                        </li>
                    ))}
                </ul>
            </div>

            <p
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 m-0 translate-y-[24%] select-none whitespace-nowrap text-center font-plus_jakarta_sans text-[clamp(4.5rem,15.5vw,17rem)] font-extrabold leading-none tracking-[-0.055em] text-[color:var(--ft-mark)]"
            >
                Essi Junior
            </p>
        </footer>
    )
})

Footer.propTypes = themeProps;
export default Footer
