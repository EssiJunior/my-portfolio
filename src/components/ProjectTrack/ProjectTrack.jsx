// REACT COMPONENTS
import { memo, useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useLenis } from 'lenis/react';
import PropTypes from 'prop-types';

// CUSTOMIZED COMPONENTS
import ProjectTile from './ProjectTile';

// UTILS
import { WIPE, clamp01 } from './useTrackMode';

// STYLES
import './projectTrack.css';

/*
 * A pinned horizontal track: the section is as tall as the viewport plus the track's overflow,
 * its inner viewport sticks, and vertical scroll slides the cards sideways. With `tail` the
 * section stays pinned a little longer so the chapter transition after it can sweep over its
 * last frame. In free mode it is a native swipe row with snap points.
 */

const pad = (n) => String(n).padStart(2, '0');

const ProjectTrack = memo(function ProjectTrack({ id, title, lede, items, level = 'h2', tail = false, free }) {
    const { t } = useTranslation();
    const lenis = useLenis();
    const Heading = level;

    const sectionRef = useRef(null);
    const viewRef = useRef(null);
    const trackRef = useRef(null);
    const progRef = useRef(null);
    const dist = useRef(0); // how far the track slides, px
    const [now, setNow] = useState(0);

    const cards = () => [...(trackRef.current?.children || [])];

    // Which card is current: the last whose left edge has passed a fifth of the visible row.
    const indexAt = useCallback((x) => {
        const view = viewRef.current;
        if (!view) return 0; // unmounted (a late callback while leaving the page)
        const s = getComputedStyle(view);
        const inner = view.clientWidth - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight);
        const edge = x + inner * 0.2;
        let i = 0;
        cards().forEach((c, k) => { if (c.offsetLeft <= edge) i = k; });
        return i;
    }, []);

    const show = useCallback((progress, x) => {
        const n = items.length;
        progRef.current?.style.setProperty('--gp', (1 + progress * (n - 1)) / n);
        setNow(progress > 0.97 ? n - 1 : indexAt(x));
    }, [items.length, indexAt]);

    useEffect(() => {
        const section = sectionRef.current, view = viewRef.current, track = trackRef.current;
        let raf = 0;
        let alive = true; // fonts.ready can resolve after the page has been left

        const update = () => {
            raf = 0;
            if (free || !alive) return;
            const h = dist.current;
            const e = h > 0 ? clamp01(-section.getBoundingClientRect().top / h) : 0;
            track.style.transform = `translate3d(${(-e * h).toFixed(1)}px,0,0)`;
            show(e, e * h);
        };
        const measure = () => {
            if (!alive) return;
            if (free) {
                section.style.height = '';
                track.style.transform = '';
                return;
            }
            fit();
            const s = getComputedStyle(view);
            const inner = view.clientWidth - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight);
            dist.current = Math.max(0, track.scrollWidth - inner);
            const extra = tail ? Math.round(window.innerHeight * WIPE) : 0;
            section.style.height = `${Math.round(window.innerHeight + dist.current + extra)}px`;
            update();
        };
        // Short screens: shrink the screenshot area until the cards fit under the heading row,
        // so the pinned view keeps its bottom margin instead of running off the screen.
        const fit = () => {
            const pin = section.firstElementChild;
            section.style.removeProperty('--pj-art');
            const cs = getComputedStyle(pin);
            const room = pin.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom)
                - pin.firstElementChild.offsetHeight - (parseFloat(cs.rowGap) || 0);
            const over = track.offsetHeight - room;
            const art = track.querySelector('.pj-card:not(.is-open) .pj-art');
            if (over > 0 && art) section.style.setProperty('--pj-art', `${Math.max(90, art.offsetHeight - over)}px`);
        };
        const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
        const onViewScroll = () => {
            if (!free) return;
            const max = view.scrollWidth - view.clientWidth;
            show(max > 0 ? view.scrollLeft / max : 0, view.scrollLeft);
        };

        measure();
        document.fonts?.ready.then(measure);
        const ro = new ResizeObserver(measure);
        ro.observe(track);
        window.addEventListener('scroll', onScroll, { passive: true });
        window.addEventListener('resize', measure);
        view.addEventListener('scroll', onViewScroll, { passive: true });
        return () => {
            alive = false;
            cancelAnimationFrame(raf);
            ro.disconnect();
            window.removeEventListener('scroll', onScroll);
            window.removeEventListener('resize', measure);
            view.removeEventListener('scroll', onViewScroll);
        };
    }, [free, tail, show]);

    // Bring card i into view: scroll the page to where the track shows it (or the row, in free mode).
    const goTo = useCallback((i, immediate = false) => {
        const list = cards();
        const card = list[Math.max(0, Math.min(list.length - 1, i))];
        if (!card) return;
        if (free) {
            const pl = parseFloat(getComputedStyle(viewRef.current).paddingLeft);
            viewRef.current.scrollTo({ left: card.offsetLeft - pl, behavior: immediate ? 'auto' : 'smooth' });
            return;
        }
        const top = sectionRef.current.getBoundingClientRect().top + window.scrollY;
        const y = top + Math.min(card.offsetLeft, dist.current);
        if (lenis) lenis.scrollTo(y, immediate ? { immediate: true, force: true } : { duration: 1.1, force: true });
        else window.scrollTo({ top: y, behavior: immediate ? 'auto' : 'smooth' });
    }, [free, lenis]);

    // Keyboard: tabbing into a card that is off to the side brings it into view.
    const onFocus = (e) => {
        if (free) return;
        // Browsers without overflow: clip may have scrolled the pin to reveal the focused link.
        e.currentTarget.scrollLeft = 0;
        e.currentTarget.parentElement.scrollLeft = 0;
        const i = cards().findIndex((c) => c.contains(e.target));
        if (i < 0) return;
        const r = cards()[i].getBoundingClientRect();
        if (r.left < 0 || r.right > window.innerWidth) goTo(i, true);
    };

    const n = items.length;

    return (
        <section
            id={id}
            ref={sectionRef}
            className={`pj${free ? ' pj--free' : ''}`}
            aria-labelledby={`${id}-title`}
        >
            <div className="pj-pin">
                <div className="pj-top">
                    <Heading className="pj-title" id={`${id}-title`}>{title}</Heading>
                    <div className="pj-side">
                        <p className="pj-lede">{lede}</p>
                        <div className="pj-meter">
                            <span className="pj-count" aria-hidden="true"><b>{pad(now + 1)}</b> / {pad(n)}</span>
                            <span className="pj-prog" ref={progRef} style={{ '--gp': 1 / n }} aria-hidden="true"><i /></span>
                            <span className="pj-nav">
                                <button type="button" onClick={() => goTo(now - 1)} disabled={now === 0} aria-label={t('prev_item')}>
                                    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>
                                </button>
                                <button type="button" onClick={() => goTo(now + 1)} disabled={now === n - 1} aria-label={t('next_item')}>
                                    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg>
                                </button>
                            </span>
                        </div>
                    </div>
                </div>
                <div className="pj-view" ref={viewRef} onFocus={onFocus}>
                    <div className="pj-track" ref={trackRef}>
                        {items.map((project, i) => (
                            <ProjectTile key={`${id}-${project.id ?? i}`} project={project} index={i} />
                        ))}
                    </div>
                </div>
            </div>
        </section>
    );
});

ProjectTrack.propTypes = {
    id: PropTypes.string.isRequired,
    title: PropTypes.string.isRequired,
    lede: PropTypes.string,
    items: PropTypes.array.isRequired,
    level: PropTypes.oneOf(['h1', 'h2']),
    tail: PropTypes.bool,
    free: PropTypes.bool,
};

export default ProjectTrack;
