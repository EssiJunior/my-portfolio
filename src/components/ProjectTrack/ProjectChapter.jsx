// REACT COMPONENTS
import { memo, useEffect, useRef } from 'react';
import PropTypes from 'prop-types';
import { useTheme } from 'styled-components';

// UTILS
import { HOLD, WIPE, clamp01 } from './useTrackMode';
import { pjTones } from './tones';

/*
 * The transition between two tracks, made of the same two sheets as the menu.
 * It overlaps the end of the track before it (negative margin) and pins when that track reaches
 * its last card. Scrolling on, a thin lead sheet and then the blue sheet sweep in from the right,
 * carrying on the track's sideways motion, while the next group's name glides across. Then the
 * sheet scrolls away upwards like a curtain, and the next track rises in under it.
 * All of it is driven by scroll, so it plays backwards on the way up. In free mode it is a
 * static divider.
 */

const ProjectChapter = memo(function ProjectChapter({ index, total, title, caption, free }) {
    const ref = useRef(null);
    const theme = useTheme();

    useEffect(() => {
        const el = ref.current;
        let raf = 0, wipe = 0, hold = 0;

        const update = () => {
            raf = 0;
            if (free) return;
            const s = -el.getBoundingClientRect().top; // px scrolled since the chapter pinned
            const lead = clamp01(s / (wipe * 0.85));
            const sheet = clamp01((s - wipe * 0.12) / (wipe * 0.88));
            el.style.setProperty('--lead', (1 - lead).toFixed(4));
            el.style.setProperty('--sheet', (1 - sheet).toFixed(4));
            el.style.setProperty('--glide', clamp01(s / (wipe + hold)).toFixed(4));
        };
        const measure = () => {
            if (free) {
                el.style.height = el.style.marginTop = '';
                ['--lead', '--sheet', '--glide'].forEach((v) => el.style.removeProperty(v));
                return;
            }
            const vh = window.innerHeight;
            wipe = Math.round(vh * WIPE);
            hold = Math.round(vh * HOLD);
            el.style.height = `${vh + wipe + hold}px`;
            el.style.marginTop = `${-(vh + wipe)}px`;
            update();
        };
        const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };

        measure();
        window.addEventListener('scroll', onScroll, { passive: true });
        window.addEventListener('resize', measure);
        return () => {
            cancelAnimationFrame(raf);
            window.removeEventListener('scroll', onScroll);
            window.removeEventListener('resize', measure);
        };
    }, [free]);

    const pad = (n) => String(n).padStart(2, '0');

    // Scroll drives --lead, --sheet (1 = hidden, 0 = covering) and --glide (0 -> 1); the
    // fallbacks are the state before the chapter pins. In free mode nothing moves.
    return (
        <div ref={ref} className="pointer-events-none relative z-[3] w-full" style={pjTones(theme.tag)} aria-hidden="true">
            <div className={free ? 'relative' : 'sticky top-0 h-svh min-h-[520px] overflow-hidden'}>
                {/* Both sheets are revealed from the right edge, the lead a beat ahead. */}
                {!free && (
                    <div className="absolute inset-0 bg-[color:var(--pj-lead)] will-change-[clip-path] [clip-path:inset(0_0_0_calc(var(--lead,1)*100%))]" />
                )}
                <div className={`flex flex-col justify-center gap-[clamp(16px,3vh,28px)] bg-[#2566E8] px-[var(--pj-pad)] text-white ${free
                    ? 'relative py-16'
                    : 'absolute inset-0 will-change-[clip-path] [clip-path:inset(0_0_0_calc(var(--sheet,1)*100%))]'}`}>
                    <p className="m-0 flex flex-wrap gap-x-7 gap-y-1.5 font-space_mono text-[13px] tracking-[0.06em] text-white/[.86]">
                        <span>{pad(index)} / {pad(total)}</span>
                        <span>{caption}</span>
                    </p>
                    {/* The next group's name glides in from the right and settles on the left margin. */}
                    <p className={`m-0 font-plus_jakarta_sans font-bold leading-[.9] tracking-[-0.06em] ${free
                        ? 'text-[clamp(48px,12vw,160px)]'
                        : 'whitespace-nowrap text-[clamp(56px,13vw,220px)] [transform:translate3d(calc((1_-_var(--glide,0))*32vw),0,0)]'}`}>
                        {title}
                    </p>
                    {/* Yellow on blue, for shapes only (logo guide): a rule that fills as the title glides. */}
                    <span className={`block h-[3px] w-[min(360px,60%)] origin-left rounded-[3px] bg-[#FFDD4A] ${free ? '' : 'scale-x-[var(--glide,0)]'}`} />
                </div>
            </div>
        </div>
    );
});

ProjectChapter.propTypes = {
    index: PropTypes.number.isRequired,
    total: PropTypes.number.isRequired,
    title: PropTypes.string.isRequired,
    caption: PropTypes.string,
    free: PropTypes.bool,
};

export default ProjectChapter;
