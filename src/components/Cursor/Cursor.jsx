// REACT COMPONENTS
import { memo, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

// STYLES
// The rule that hides the system cursor is global, in index.css (html.ej-cursor-on).

/*
 * Custom cursor: a dot with a tapered trail.
 *
 * - The dot eases towards the pointer. The trail is a chain of points, each easing towards the
 *   one ahead, drawn on a canvas as one ribbon that narrows and fades. The loop sleeps when
 *   nothing moves.
 * - Over anything clickable the dot shrinks and a ring opens around it.
 * - Over [data-cursor-icon="name"] (menu links) it swells into a disc holding that icon.
 * - Over [data-cursor-label="text"] (project images) it becomes a bigger disc holding the text.
 * - Over [data-cursor-drag] (the globe) it shows its ring with an arrow either side; the arrows
 *   ease apart while the button is down.
 * - Inside [data-cursor-dark] (areas that are dark or blue in both themes) it switches to yellow.
 *
 * Fine pointers only, rendered in a portal outside #root so the prerender never captures it.
 */

const LINK = 'a, button, [role="button"], label, summary, select, input[type="submit"], input[type="checkbox"], [data-cursor-link]';
const TEXT = 'input:not([type="submit"]):not([type="checkbox"]), textarea, [contenteditable="true"]';
const N = 12;       // points in the trail
const HEAD_W = 5;   // ribbon width at the dot, px

const ICONS = {
    home: <><path d="M4 11.2 12 4.5l8 6.7" /><path d="M6.2 9.6V18a1.6 1.6 0 0 0 1.6 1.6h8.4a1.6 1.6 0 0 0 1.6-1.6V9.6" /><path d="M10 19.6v-4.4a2 2 0 0 1 4 0v4.4" /></>,
    user: <><circle cx="12" cy="8.6" r="3.8" /><path d="M4.8 19.6c1.2-3.4 3.9-5.2 7.2-5.2s6 1.8 7.2 5.2" /></>,
    chat: <path d="M12 4.2c4.7 0 8.2 3.2 8.2 7.2s-3.5 7.2-8.2 7.2c-1 0-2-.15-2.9-.45L4.5 20l1.2-4.1a6.8 6.8 0 0 1-1.9-4.5c0-4 3.5-7.2 8.2-7.2Z" />,
    case: <><rect x="3.8" y="7.4" width="16.4" height="11.6" rx="2.4" /><path d="M9 7.4V6a1.6 1.6 0 0 1 1.6-1.6h2.8A1.6 1.6 0 0 1 15 6v1.4" /><path d="M3.8 12.4h16.4" /></>,
    grid: <><rect x="4" y="4" width="7" height="7" rx="2" /><rect x="13" y="4" width="7" height="7" rx="2" /><rect x="4" y="13" width="7" height="7" rx="2" /><rect x="13" y="13" width="7" height="7" rx="2" /></>,
    doc: <><path d="M14 4H7.6A1.6 1.6 0 0 0 6 5.6v12.8A1.6 1.6 0 0 0 7.6 20h8.8a1.6 1.6 0 0 0 1.6-1.6V8Z" /><path d="M14 4v4h4" /><path d="M9 13h6M9 16.4h4" /></>,
};
const ICON_NAMES = Object.keys(ICONS);

/*
 * Styles. The effect toggles state classes on the wrapper (is-on, is-link, is-drag, is-down,
 * is-text, is-badge, is-label, is-dark); the parts react to them through `group-[.is-x]/c:`.
 * Colours follow the logo guide: yellow with navy ink in the dark theme and inside dark areas,
 * Essi blue with white ink in the light theme (no yellow on white). The canvas trail reads the
 * same variables (readColors).
 */
const EASE = 'ease-[cubic-bezier(0.19,1,0.22,1)]';
const WRAP = `ej-cursor group/c pointer-events-none fixed left-0 top-0 z-[2147483000] h-0 w-0 opacity-0 transition-opacity duration-[350ms]
    will-change-transform [&.is-on]:opacity-100
    [--ej-cursor:#FFDD4A] [--ej-cursor-rgb:255,221,74] [--ej-cursor-ink:#0D1224] [--ej-cursor-edge-rgb:13,18,36]
    [html[data-theme=light]_&:not(.is-dark)]:[--ej-cursor:#2566E8] [html[data-theme=light]_&:not(.is-dark)]:[--ej-cursor-rgb:37,102,232]
    [html[data-theme=light]_&:not(.is-dark)]:[--ej-cursor-ink:#fff]`;
const DISC_OFF = 'group-[.is-badge]/c:!opacity-0 group-[.is-label]/c:!opacity-0'; // the discs replace dot and ring
const RING = `absolute left-0 top-0 h-[38px] w-[38px] -translate-x-1/2 -translate-y-1/2 scale-[.2] rounded-full border-[1.5px] border-[color:var(--ej-cursor)] opacity-0
    shadow-[0_0_0_1px_rgba(var(--ej-cursor-edge-rgb),0.16),inset_0_0_0_1px_rgba(var(--ej-cursor-edge-rgb),0.1),0_0_18px_rgba(var(--ej-cursor-rgb),0.35)]
    transition-[transform,opacity] [transition-duration:.55s,.35s] ${EASE} motion-reduce:transition-none
    group-[.is-drag]/c:opacity-100 group-[.is-link]/c:opacity-100
    group-[.is-drag:not(.is-down)]/c:scale-100 group-[.is-link:not(.is-down)]/c:scale-100 group-[.is-down]/c:scale-[.82] ${DISC_OFF}`;
const DOT = `absolute left-0 top-0 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[color:var(--ej-cursor)]
    shadow-[0_0_0_1px_rgba(var(--ej-cursor-edge-rgb),0.28),0_0_14px_rgba(var(--ej-cursor-rgb),0.55),0_2px_8px_rgba(var(--ej-cursor-edge-rgb),0.14)]
    transition-[width,height,opacity] [transition-duration:.45s,.45s,.3s] ${EASE} motion-reduce:transition-none
    group-[.is-drag:not(.is-down)]/c:h-1.5 group-[.is-drag:not(.is-down)]/c:w-1.5 group-[.is-link:not(.is-down)]/c:h-1.5 group-[.is-link:not(.is-down)]/c:w-1.5
    group-[.is-down]/c:h-[7px] group-[.is-down]/c:w-[7px] group-[.is-text]/c:opacity-0 ${DISC_OFF}`;
// The disc with an icon (menu links); scaled and swapped by the Web Animations API.
const BADGE = 'absolute -left-[39px] -top-[39px] grid h-[78px] w-[78px] scale-0 place-items-center rounded-full bg-[color:var(--ej-cursor)] text-[color:var(--ej-cursor-ink)] will-change-transform';
const BADGE_ICON = 'invisible h-8 w-8 fill-none stroke-current stroke-[1.5] opacity-0 [grid-area:1/1] [stroke-linecap:round] [stroke-linejoin:round]';
// The disc with words (project images).
const LABEL = `absolute -left-[66px] -top-[66px] grid h-[132px] w-[132px] scale-0 place-items-center whitespace-nowrap rounded-full
    bg-[color:var(--ej-cursor)] font-space_mono text-[11px] font-bold uppercase leading-none tracking-[0.14em] text-[color:var(--ej-cursor-ink)]
    shadow-[0_10px_30px_rgba(var(--ej-cursor-edge-rgb),0.12)] transition-transform duration-500 ${EASE} will-change-transform motion-reduce:transition-none
    group-[.is-label:not(.is-down)]/c:scale-100 group-[.is-label.is-down]/c:scale-90`;
// Arrows either side of the ring (the draggable globe); they ease apart while the button is down.
const ARROW = `absolute -top-2 h-4 w-4 fill-none stroke-[color:var(--ej-cursor)] stroke-[2.4] [stroke-linecap:round] [stroke-linejoin:round]
    transition-transform duration-[550ms] ${EASE}`;

const canUseCursor = () =>
    typeof window !== 'undefined' && window.matchMedia && matchMedia('(pointer: fine)').matches;

const Cursor = memo(function Cursor() {
    const [enabled] = useState(canUseCursor);
    const wrapRef = useRef(null);
    const trailRef = useRef(null);
    const badgeRef = useRef(null);
    const labelRef = useRef(null);

    useEffect(() => {
        if (!enabled) return;
        const wrap = wrapRef.current, trail = trailRef.current, badge = badgeRef.current, label = labelRef.current;
        const ctx = trail.getContext('2d');
        const root = document.documentElement;
        const reduceMq = matchMedia('(prefers-reduced-motion: reduce)');
        let REDUCE = reduceMq.matches;
        const onReduce = (e) => { REDUCE = e.matches; };
        reduceMq.addEventListener?.('change', onReduce);
        root.classList.add('ej-cursor-on');

        let mx = -100, my = -100, cx = -100, cy = -100, seen = false, fade = 0;
        const pts = Array.from({ length: N }, () => ({ x: -100, y: -100 }));
        const icons = [...badge.children];
        let shown = null;
        let rgb = '255,221,74', edge = '13,18,36';

        // The trail is drawn on a canvas, so it reads its colours from the cursor's CSS vars.
        function readColors() {
            const s = getComputedStyle(wrap);
            rgb = s.getPropertyValue('--ej-cursor-rgb').trim() || rgb;
            edge = s.getPropertyValue('--ej-cursor-edge-rgb').trim() || edge;
        }

        // ---------- the icon disc ----------
        const anim = (el, frames, opts) => (REDUCE || !el.animate ? null : el.animate(frames, { fill: 'forwards', ...opts }));
        const BACK = (s) => `cubic-bezier(.34,${1 + s * 0.28},.64,1)`; // close to GSAP's back.out(s)
        function setBadge(name) {
            if (name && !ICON_NAMES.includes(name)) name = null;
            if (name === shown) return;
            const was = shown; shown = name;
            wrap.classList.toggle('is-badge', !!name);
            const on = name && icons[ICON_NAMES.indexOf(name)];
            const off = was && icons[ICON_NAMES.indexOf(was)];
            if (REDUCE || !badge.animate) {
                badge.style.transform = name ? 'scale(1)' : 'scale(0)';
                if (off) { off.style.opacity = 0; off.style.visibility = 'hidden'; }
                if (on) { on.style.opacity = 1; on.style.visibility = 'visible'; }
                return;
            }
            if (off) {
                anim(off, [
                    { transform: 'translateY(0) scale(1)', opacity: 1, visibility: 'visible' },
                    { transform: `translateY(${name ? -24 : 0}px) scale(.6)`, opacity: 0, visibility: 'hidden' },
                ], { duration: 200, easing: 'cubic-bezier(.55,0,1,.45)' });
            }
            if (on) {
                anim(on, [
                    { transform: `translateY(${was ? 24 : 0}px) scale(${was ? 0.6 : 0.2}) rotate(${was ? 0 : -45}deg)`, opacity: 0, visibility: 'visible' },
                    { transform: 'translateY(0) scale(1) rotate(0deg)', opacity: 1, visibility: 'visible' },
                ], { duration: 550, delay: was ? 100 : 140, easing: BACK(2.2) });
            }
            const from = getComputedStyle(badge).transform;
            if (name && !was) anim(badge, [{ transform: from }, { transform: 'scale(1)' }], { duration: 600, easing: BACK(1.7) });
            else if (name) anim(badge, [{ transform: 'scale(.84)' }, { transform: 'scale(1)' }], { duration: 550, easing: BACK(3) });
            else anim(badge, [{ transform: from }, { transform: 'scale(0)' }], { duration: 300, easing: 'cubic-bezier(.55,0,1,.45)' });
        }
        function press(down) {
            if (!shown || REDUCE || !badge.animate) return;
            anim(badge, [{ transform: getComputedStyle(badge).transform }, { transform: down ? 'scale(.88)' : 'scale(1)' }],
                { duration: down ? 150 : 400, easing: down ? 'ease-out' : BACK(3) });
        }

        // ---------- the text disc ----------
        function setLabel(text) {
            if (text && label.textContent !== text) label.textContent = text;
            wrap.classList.toggle('is-label', !!text);
        }

        // ---------- what the pointer is over ----------
        let dark = null;
        function setHover(target) {
            const el = target && target.closest ? target : null;
            const visible = (node) => node && !node.closest('[aria-hidden="true"]') ? node : null;
            // A text field wins over a label around it: show the text caret, not the ring.
            const text = el && el.closest(TEXT);
            const link = !text && el && el.closest(LINK);
            const icon = visible(el && el.closest('[data-cursor-icon]'));
            const lb = visible(el && el.closest('[data-cursor-label]'));
            const drag = el && el.closest('[data-cursor-drag]');
            const dm = drag ? drag.getAttribute('data-cursor-drag') : '';
            setBadge(icon ? icon.getAttribute('data-cursor-icon') : null);
            setLabel(lb ? lb.getAttribute('data-cursor-label') : '');
            wrap.classList.toggle('is-drag', dm === 'on');
            wrap.classList.toggle('is-link', !!link || dm === 'link');
            wrap.classList.toggle('is-text', !!text);
            const isDark = !!(el && el.closest('[data-cursor-dark]'));
            if (isDark !== dark) { dark = isDark; wrap.classList.toggle('is-dark', isDark); readColors(); }
        }

        // ---------- canvas ----------
        let box = null; // area drawn last frame, so only that is cleared
        function size() {
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            trail.width = Math.round(innerWidth * dpr);
            trail.height = Math.round(innerHeight * dpr);
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            box = null;
        }
        size();

        // One filled ribbon through the chain, narrowing to a point at the tail.
        function ribbon(extra, fill) {
            const L = [], R = [];
            for (let i = 0; i < N; i++) {
                const a = pts[Math.max(0, i - 1)], b = pts[Math.min(N - 1, i + 1)];
                const dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy) || 1;
                const t = i / (N - 1);
                const w = (HEAD_W * Math.pow(1 - t, 1.35) + extra * (1 - t)) / 2;
                const nx = (-dy / len) * w, ny = (dx / len) * w;
                L.push({ x: pts[i].x + nx, y: pts[i].y + ny });
                R.push({ x: pts[i].x - nx, y: pts[i].y - ny });
            }
            ctx.beginPath();
            ctx.moveTo(L[0].x, L[0].y);
            for (let i = 1; i < N - 1; i++) ctx.quadraticCurveTo(L[i].x, L[i].y, (L[i].x + L[i + 1].x) / 2, (L[i].y + L[i + 1].y) / 2);
            ctx.lineTo(pts[N - 1].x, pts[N - 1].y);
            for (let i = N - 2; i > 0; i--) ctx.quadraticCurveTo(R[i].x, R[i].y, (R[i].x + R[i - 1].x) / 2, (R[i].y + R[i - 1].y) / 2);
            ctx.lineTo(R[0].x, R[0].y);
            ctx.closePath();
            ctx.fillStyle = fill;
            ctx.fill();
        }

        function draw(len) {
            if (box) { ctx.clearRect(box[0] - 10, box[1] - 10, box[2] - box[0] + 20, box[3] - box[1] + 20); box = null; }
            if (REDUCE || fade < 0.01 || len < 3) return;
            const b = [1e9, 1e9, -1e9, -1e9];
            for (const p of pts) {
                b[0] = Math.min(b[0], p.x); b[1] = Math.min(b[1], p.y);
                b[2] = Math.max(b[2], p.x); b[3] = Math.max(b[3], p.y);
            }
            box = b;
            const h = pts[0], tl = pts[N - 1];
            const a = fade * Math.min(1, len / 40);
            const ge = ctx.createLinearGradient(h.x, h.y, tl.x, tl.y);
            ge.addColorStop(0, `rgba(${edge},${(0.12 * a).toFixed(3)})`);
            ge.addColorStop(1, `rgba(${edge},0)`);
            ribbon(1.6, ge); // a faint edge so the colour reads on any background
            const gc = ctx.createLinearGradient(h.x, h.y, tl.x, tl.y);
            gc.addColorStop(0, `rgba(${rgb},${(0.95 * a).toFixed(3)})`);
            gc.addColorStop(0.55, `rgba(${rgb},${(0.45 * a).toFixed(3)})`);
            gc.addColorStop(1, `rgba(${rgb},0)`);
            ribbon(0, gc);
        }

        // ---------- frame loop (runs only while something moves) ----------
        let running = false, prev = 0, raf = 0, scrolled = false, lastHit = 0;
        function wake() {
            if (running) return;
            running = true; prev = performance.now();
            raf = requestAnimationFrame(frame);
        }
        function frame(now) {
            const dt = Math.min(0.05, Math.max(0.001, (now - prev) / 1000));
            prev = now;
            const k = 1 - Math.exp(-dt * 34);
            cx += (mx - cx) * k; cy += (my - cy) * k;
            wrap.style.transform = `translate3d(${cx.toFixed(2)}px,${cy.toFixed(2)}px,0)`;

            // Smooth scrolling moves things under a still pointer, so re-check what it's over.
            if (scrolled && now - lastHit > 90) {
                scrolled = false; lastHit = now;
                setHover(document.elementFromPoint(mx, my));
            }

            pts[0].x = cx; pts[0].y = cy;
            const kt = 1 - Math.exp(-dt * 95);
            let len = 0;
            for (let i = 1; i < N; i++) {
                pts[i].x += (pts[i - 1].x - pts[i].x) * kt;
                pts[i].y += (pts[i - 1].y - pts[i].y) * kt;
                len += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
            }
            fade += ((seen ? 1 : 0) - fade) * (1 - Math.exp(-dt * 8));
            draw(len);

            const busy = Math.abs(mx - cx) + Math.abs(my - cy) > 0.05 || len > 0.5 || scrolled || Math.abs((seen ? 1 : 0) - fade) > 0.01;
            if (busy) raf = requestAnimationFrame(frame);
            else { running = false; draw(0); }
        }

        // ---------- events ----------
        const onMove = (e) => {
            if (e.pointerType && e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
            mx = e.clientX; my = e.clientY;
            if (!seen) {
                seen = true; cx = mx; cy = my; wrap.classList.add('is-on');
                for (const p of pts) { p.x = mx; p.y = my; }
            }
            setHover(e.target);
            wake();
        };
        const onDown = () => { wrap.classList.add('is-down'); press(true); };
        const onUp = () => { wrap.classList.remove('is-down'); press(false); };
        const hide = () => { wrap.classList.remove('is-on'); seen = false; setBadge(null); setLabel(''); wake(); };
        const onOut = (e) => { if (!e.relatedTarget) hide(); };
        // A click usually navigates or opens/closes something: drop the discs, then look again.
        const onClick = () => {
            setBadge(null); setLabel('');
            requestAnimationFrame(() => { if (seen) setHover(document.elementFromPoint(mx, my)); });
        };
        const onScroll = () => { if (seen) { scrolled = true; wake(); } };
        // The menu opened or closed, or the theme changed, under a still pointer.
        const recheck = () => { readColors(); if (seen) setHover(document.elementFromPoint(mx, my)); };
        const themeObs = new MutationObserver(recheck);
        themeObs.observe(root, { attributes: true, attributeFilter: ['data-theme'] });

        readColors();
        document.addEventListener('pointermove', onMove, { passive: true });
        document.addEventListener('pointerdown', onDown, { passive: true });
        document.addEventListener('pointerup', onUp, { passive: true });
        document.addEventListener('mouseout', onOut);
        document.addEventListener('click', onClick);
        document.addEventListener('ej:menu', recheck);
        window.addEventListener('blur', hide);
        window.addEventListener('scroll', onScroll, { passive: true, capture: true });
        window.addEventListener('resize', size);

        return () => {
            cancelAnimationFrame(raf);
            themeObs.disconnect();
            reduceMq.removeEventListener?.('change', onReduce);
            root.classList.remove('ej-cursor-on');
            document.removeEventListener('pointermove', onMove);
            document.removeEventListener('pointerdown', onDown);
            document.removeEventListener('pointerup', onUp);
            document.removeEventListener('mouseout', onOut);
            document.removeEventListener('click', onClick);
            document.removeEventListener('ej:menu', recheck);
            window.removeEventListener('blur', hide);
            window.removeEventListener('scroll', onScroll, { capture: true });
            window.removeEventListener('resize', size);
        };
    }, [enabled]);

    if (!enabled) return null;

    return createPortal(
        <>
            <canvas ref={trailRef} className="pointer-events-none fixed inset-0 z-[2147482000] h-screen w-screen" aria-hidden="true" />
            <div ref={wrapRef} className={WRAP} aria-hidden="true">
                <span className={RING} />
                <span className={DOT} />
                <span ref={badgeRef} className={BADGE}>
                    {ICON_NAMES.map((name) => (
                        <svg key={name} viewBox="0 0 24 24" aria-hidden="true" className={BADGE_ICON}>{ICONS[name]}</svg>
                    ))}
                </span>
                <span className="absolute left-0 top-0 opacity-0 transition-opacity duration-300 group-[.is-drag]/c:opacity-100">
                    <svg viewBox="0 0 24 24" className={`${ARROW} -left-[37px] group-[.is-drag.is-down]/c:-translate-x-[7px]`}><path d="M15 5l-7 7 7 7" /></svg>
                    <svg viewBox="0 0 24 24" className={`${ARROW} left-[21px] group-[.is-drag.is-down]/c:translate-x-[7px]`}><path d="M9 5l7 7-7 7" /></svg>
                </span>
                <span ref={labelRef} className={LABEL} />
            </div>
        </>,
        document.body
    );
});

export default Cursor;
