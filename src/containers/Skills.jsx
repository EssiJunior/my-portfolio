// REACT COMPONENTS
import { memo, useEffect, useRef } from 'react'
import { useTranslation } from "react-i18next";
import { useTheme } from 'styled-components'
import { motion, useAnimationFrame, useMotionValue, useReducedMotion } from 'framer-motion'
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

// The drifting row. It moves left at DRIFT px/s, eases to a stop under the pointer, and can be
// dragged (mouse or touch) and flung: on release it keeps the flick's speed, which then settles
// back to the drift. Two copies of the list loop seamlessly (x wraps over one copy's width).
// touch-action: pan-y leaves vertical swipes to the page.
const DRIFT = -40;       // px/s, leftward
const SETTLE = 500;      // ms: how quickly a fling (or a stop) eases to the target speed

const DragMarquee = ({ items }) => {
    const x = useMotionValue(0);
    const copyRef = useRef(null);
    const width = useRef(0);
    const speed = useRef(DRIFT);
    const hover = useRef(false);
    const drag = useRef(null); // { x, t, v } while a pointer holds the row

    useEffect(() => {
        const measure = () => { width.current = copyRef.current?.offsetWidth || 0; };
        measure();
        const ro = new ResizeObserver(measure);
        if (copyRef.current) ro.observe(copyRef.current);
        return () => ro.disconnect();
    }, []);

    const wrap = (v) => {
        const w = width.current;
        return w ? (((v % w) + w) % w) - w : v;
    };

    useAnimationFrame((_, delta) => {
        if (drag.current) return;
        const target = hover.current ? 0 : DRIFT;
        speed.current += (target - speed.current) * (1 - Math.exp(-delta / SETTLE));
        x.set(wrap(x.get() + (speed.current * delta) / 1000));
    });

    const onDown = (e) => {
        if (e.pointerType === 'mouse' && e.button !== 0) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        drag.current = { x: e.clientX, t: performance.now(), v: 0 };
    };
    const onMove = (e) => {
        const d = drag.current;
        if (!d) return;
        const now = performance.now();
        const dx = e.clientX - d.x;
        const dt = Math.max(1, now - d.t);
        d.v = 0.8 * ((dx / dt) * 1000) + 0.2 * d.v; // px/s, smoothed
        d.x = e.clientX; d.t = now;
        x.set(wrap(x.get() + dx));
    };
    const onUp = () => {
        const d = drag.current;
        if (!d) return;
        // A pause before letting go means no fling.
        const still = performance.now() - d.t > 80;
        speed.current = still ? 0 : Math.max(-3000, Math.min(3000, d.v));
        drag.current = null;
    };

    return (
        <div
            className="cursor-grab touch-pan-y select-none overflow-hidden active:cursor-grabbing"
            data-cursor-drag="on"
            onPointerEnter={(e) => { if (e.pointerType === 'mouse') hover.current = true; }}
            onPointerLeave={() => { hover.current = false; }}
            onPointerDown={onDown}
            onPointerMove={onMove}
            onPointerUp={onUp}
            onPointerCancel={onUp}
        >
            <motion.div className="flex w-max py-3" style={{ x }}>
                {[0, 1].map((copy) => (
                    <div key={copy} ref={copy === 0 ? copyRef : undefined} className="flex">
                        {items.map((skill) => <Wordmark key={skill.id} skill={skill} className="mr-16 sm:mr-24" />)}
                    </div>
                ))}
            </motion.div>
        </div>
    );
};

DragMarquee.propTypes = { items: PropTypes.array.isRequired };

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
                logos; it can be dragged and flung. Screen readers get the plain list; the moving copies are hidden from them.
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
                    <DragMarquee items={skills} />
                )}
            </div>
        </div>
    );
})

Skills.propTypes = themeProps;
export default Skills;