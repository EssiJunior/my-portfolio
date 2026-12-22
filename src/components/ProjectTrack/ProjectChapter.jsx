// REACT COMPONENTS
import { memo, useEffect, useRef } from 'react';
import PropTypes from 'prop-types';

// UTILS
import { HOLD, WIPE, clamp01 } from './useTrackMode';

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

    return (
        <div ref={ref} className={`pj-chapter${free ? ' pj-chapter--free' : ''}`} aria-hidden="true">
            <div className="pj-chapter-pin">
                <div className="pj-ch-lead" />
                <div className="pj-ch-sheet">
                    <p className="pj-ch-meta">
                        <span>{pad(index)} / {pad(total)}</span>
                        <span>{caption}</span>
                    </p>
                    <p className="pj-ch-title">{title}</p>
                    <span className="pj-ch-rule" />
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
