// REACT COMPONENTS
import { memo } from 'react'
import { useTranslation } from "react-i18next";
import Marquee from "react-fast-marquee";
import { useTheme } from 'styled-components'
import { useReducedMotion } from 'framer-motion'
import PropTypes from 'prop-types'

// CUSTOMIZED COMPONENTS
import PrimaryHeading from '@/components/Headings/Primary';
import PrimaryHeadingOverlay from '@/components/Overlays/PrimaryHeadingOverlay';
import LineOverlay from '@/components/Overlays/LineOverlay';

// UTILS
import { themeProps } from "@/utils/prop-types";
import { skills } from "@/utils/utilities";


// One tool, set like a logo: its icon and name in a single colour, at one height.
const Wordmark = ({ skill, className = '' }) => (
    <span className={`flex items-center gap-3 whitespace-nowrap font-plus_jakarta_sans text-[clamp(1.05rem,1.4vw,1.3rem)] font-semibold tracking-[-0.01em] opacity-50 transition-opacity duration-300 hover:opacity-100 motion-reduce:transition-none [&_svg]:h-[1.35em] [&_svg]:w-[1.35em] ${className}`}>
        {skill.icon}
        {skill.tag}
    </span>
);

Wordmark.propTypes = {
    skill: PropTypes.shape({ icon: PropTypes.node, tag: PropTypes.string }).isRequired,
    className: PropTypes.string,
};

const Skills = memo(function Skills({ skillsRef }) {
    const theme = useTheme()
    const {t} = useTranslation();
    const reduce = useReducedMotion();

    return (
        <div id="skills" className={`relative z-50`} ref={skillsRef}>
            <PrimaryHeadingOverlay />
            <LineOverlay />

            <PrimaryHeading subText={t('skSub')} text={t('sk')} />

            {/* The tools as one-colour wordmarks (icon and name), drifting slowly like a row of client
                logos. Screen readers get the plain list; the moving copies are hidden from them.
                Under reduced motion the row stands still and wraps. */}
            <ul className="sr-only">
                {skills.map(skill => <li key={skill.id}>{skill.tag}</li>)}
            </ul>
            <div className="my-16 w-full" aria-hidden="true" style={{ color: theme.colors.text }}>
                {reduce ? (
                    <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-x-16 gap-y-8 px-6">
                        {skills.map(skill => <Wordmark key={skill.id} skill={skill} />)}
                    </div>
                ) : (
                    <Marquee gradient={false} speed={40} pauseOnHover={true} delay={0} play={true} direction="left">
                        {skills.map(skill => <Wordmark key={skill.id} skill={skill} className="mr-16 sm:mr-24" />)}
                    </Marquee>
                )}
            </div>
        </div>
    );
})

Skills.propTypes = themeProps;
export default Skills;