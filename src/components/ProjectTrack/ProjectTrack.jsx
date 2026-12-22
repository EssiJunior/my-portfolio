// REACT COMPONENTS
import { memo, useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useLenis } from 'lenis/react';
import PropTypes from 'prop-types';
import { useTheme } from 'styled-components';

// CUSTOMIZED COMPONENTS
import ProjectTile from './ProjectTile';

// UTILS
import { WIPE, clamp01 } from './useTrackMode';
import { pjFocus, pjTones } from './tones';

/*
 * A pinned horizontal track: the section is as tall as the viewport plus the track's overflow,
 * its inner viewport sticks, and vertical scroll slides the cards sideways. With `tail` the
 * section stays pinned a little longer so the chapter transition after it can sweep over its
 * last frame. In free mode it is a native swipe row with snap points.
 */

const pad = (n) => String(n).padStart(2, '0');

const ProjectTrack = memo(function ProjectTrack({ id, title, lede, items, level = 'h2', tail = false, free }) {
    const { t } = useTranslation();
    const theme = useTheme();
    const lenis = useLenis();
    const Heading = level;

    const sectionRef = useRef(null);
    const pinRef = useRef(null);
    const headRef = useRef(null);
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
        // Short screens: shrink the cards' browser window until the cards fit under the heading row,
        // so the pinned view keeps its bottom margin instead of running off the screen.
        const fit = () => {
            const pin = pinRef.current, head = headRef.current;
            section.style.removeProperty('--pj-art');
            const cs = getComputedStyle(pin);
            const room = pin.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom)
                - head.offsetHeight - (parseFloat(cs.rowGap) || 0);
            const over = track.offsetHeight - room;
            const art = track.querySelector('.pj-card:not(.is-open) .pj-art');
            if (over > 0 && art) section.style.setProperty('--pj-art', `${Math.max(110, art.offsetHeight - over)}px`);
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

    // Chevrons of the prev/next buttons.
    const chevron = (d) => (
        <svg viewBox="0 0 24 24" aria-hidden="true" className="h-3.5 w-3.5 fill-none stroke-current stroke-2 [stroke-linecap:round] [stroke-linejoin:round]">
            <path d={d} />
        </svg>
    );
    const navBtn = `grid h-[34px] w-[34px] place-items-center rounded-full border border-[color:var(--pj-line-2)] bg-transparent p-0 text-[color:var(--pj-text)] transition-[background-color,color,border-color,opacity] duration-[250ms] enabled:hover:border-transparent enabled:hover:bg-[color:var(--pj-text)] enabled:hover:text-[color:var(--bg)] disabled:opacity-35 motion-reduce:transition-none ${pjFocus}`;

    return (
        <section
            id={id}
            ref={sectionRef}
            className="relative isolate z-[1] w-full text-[color:var(--pj-text)]"
            style={pjTones(theme.tag)}
            aria-labelledby={`${id}-title`}
        >
            {/* Two soft glows behind the track. */}
            <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(45%_40%_at_22%_18%,var(--pj-glow-a),transparent_70%),radial-gradient(30%_34%_at_86%_40%,var(--pj-glow-b),transparent_70%)]"
            />
            {/* The pinned viewport: the heading row, then the cards. */}
            <div ref={pinRef} className={`box-border flex flex-col justify-center gap-[clamp(32px,6vh,64px)] overflow-clip ${free
                ? 'relative pb-10 pt-14'
                : 'sticky top-0 h-svh min-h-[520px] pb-[clamp(36px,7vh,72px)] pt-[clamp(64px,9vh,96px)]'}`}>
                <div ref={headRef} className="flex flex-wrap items-end justify-between gap-x-12 gap-y-[18px] px-[var(--pj-pad)]">
                    {/* h2 is Space Mono site-wide; the track titles use the body face. */}
                    <Heading
                        id={`${id}-title`}
                        className="m-0 font-plus_jakarta_sans text-[clamp(40px,min(6.4vw,10vh),104px)] font-bold leading-[.92] tracking-[-0.05em] text-[color:var(--pj-text)]"
                    >
                        {title}
                    </Heading>
                    <div className="grid w-[min(400px,100%)] justify-items-start gap-3.5 max-sm:w-full">
                        <p className="m-0 text-[clamp(15px,1.2vw,17px)] leading-normal text-[color:var(--pj-soft)] max-sm:hidden sm:[@media(max-height:760px)]:hidden">
                            {lede}
                        </p>
                        <div className="flex w-full items-center gap-3.5 font-space_mono text-xs tracking-[0.08em] text-[color:var(--pj-muted)]">
                            <span aria-hidden="true"><b className="font-bold text-[color:var(--pj-text)]">{pad(now + 1)}</b> / {pad(n)}</span>
                            {/* Solid secondary: yellow in the dark theme, blue 400 in the light one. */}
                            <span className="relative h-0.5 flex-1 overflow-hidden rounded-sm bg-[color:var(--pj-line-2)]" ref={progRef} style={{ '--gp': 1 / n }} aria-hidden="true">
                                <i className="absolute inset-0 origin-left scale-x-[var(--gp,0.14)] bg-secondary" />
                            </span>
                            <span className="flex gap-1.5">
                                <button type="button" className={navBtn} onClick={() => goTo(now - 1)} disabled={now === 0} aria-label={t('prev_item')}>
                                    {chevron('M15 5l-7 7 7 7')}
                                </button>
                                <button type="button" className={navBtn} onClick={() => goTo(now + 1)} disabled={now === n - 1} aria-label={t('next_item')}>
                                    {chevron('M9 5l7 7-7 7')}
                                </button>
                            </span>
                        </div>
                    </div>
                </div>
                {/* Free mode: a native swipe row with snap points and no scrollbar. */}
                <div
                    ref={viewRef}
                    onFocus={onFocus}
                    className={`px-[var(--pj-pad)] ${free
                        ? 'snap-x snap-mandatory scroll-px-[var(--pj-pad)] overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden'
                        : 'overflow-visible'}`}
                >
                    <div className="relative flex w-max items-stretch gap-[clamp(14px,1.6vw,22px)] will-change-transform" ref={trackRef}>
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
