// REACT COMPONENTS
import { memo, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import PropTypes from 'prop-types';

// HOOKS
import { useTheme } from 'styled-components';

// UTILS
import { pjFocus } from './tones';

/*
 * A project card on /projects. Text first: the number and role, the name, the description. Below
 * it, the project's site in a small browser window, then the stack and the links.
 * The window starts "inactive": grey dots and the screenshot toned to Essi blue, so every card
 * reads the same whatever the site looks like. Hovering the card (or focusing inside it) makes
 * it active: it lifts a little, its dots light up, the colours come back and the page scrolls
 * slowly inside it, as if browsing the site. Screens without hover show it active all the time.
 * Colours: --pj-* in tones.js.
 */

// Long descriptions get a wider card.
const WIDE_FROM = 300;
// Room kept for the "+N" chip when the stack doesn't fit on one row, px.
const MORE_CHIP = 44;

const pad = (n) => String(n).padStart(2, '0');

const mono = 'font-space_mono text-[11px]';

const Arrow = () => (
    <svg
        viewBox="0 0 16 16"
        aria-hidden="true"
        className="h-3 w-3 fill-none stroke-current stroke-[1.8] [stroke-linecap:round] [stroke-linejoin:round]
            transition-transform duration-500 ease-[cubic-bezier(0.19,1,0.22,1)] group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5
            motion-reduce:transition-none"
    >
        <path d="M4.5 11.5l7-7M5.5 4.5h6v6" />
    </svg>
);

// The name of a tool, rising above its chip on hover.
// `end`: anchored to the chip's right edge, for the last chip of the row.
const Tip = ({ children, hidden, end }) => (
    <span aria-hidden={hidden || undefined} className={`pointer-events-none absolute bottom-[calc(100%+6px)] z-[3] translate-y-1.5 whitespace-nowrap
        ${end ? 'right-0' : 'left-1/2 -translate-x-1/2'}
        rounded-md bg-[#080B17] px-2 py-1 font-plus_jakarta_sans text-xs font-medium leading-[1.3] text-white opacity-0
        transition-[opacity,transform] duration-300 ease-[var(--pj-ease)] group-hover/tool:translate-y-0 group-hover/tool:opacity-100
        motion-reduce:transition-none`}>
        {children}
    </span>
);

const chip = 'relative grid h-[30px] min-w-[30px] flex-none place-items-center rounded-[9px] border border-[color:var(--pj-line)] px-1.5 text-[color:var(--pj-soft)]';

const ToolChip = ({ tool }) =>
    tool?.icon ? (
        <li className={`group/tool ${chip} [&>svg]:h-4 [&>svg]:w-4`}>
            {tool.icon}
            <Tip>{tool.label}</Tip>
        </li>
    ) : (
        <li className={`${chip} ${mono} whitespace-nowrap`}>{tool?.label}</li>
    );

// Active = hover or focus inside the card (group-hover/card + group-focus-within/card). The
// inactive look only applies where hover exists ([@media(hover:hover)]:), so touch screens always
// see the active one. Classes are written out in full: Tailwind only generates what it can read.
// The dots, inactive grey, active lit:
const DOTS = [
    'bg-red group-hover/card:bg-red group-focus-within/card:bg-red',
    'bg-tertiary group-hover/card:bg-tertiary group-focus-within/card:bg-tertiary',
    'bg-green group-hover/card:bg-green group-focus-within/card:bg-green',
];

// The site's address, as the window's title: "expert-link.essijunior.com".
const host = (url) => {
    try { return new URL(url).hostname.replace(/^www\./, ''); } catch { return ''; }
};

const Shot = ({ project, t }) => {
    if (!project.image) {
        // No screenshot yet: the project's name as a component tag, in the site's code style.
        return (
            <div className="absolute inset-0 grid place-items-center" aria-hidden="true">
                <code className="font-space_mono text-[clamp(14px,1.3vw,18px)] text-[color:var(--pj-muted)]">&lt;{project.name.replace(/[^A-Za-z0-9]+/g, '')} /&gt;</code>
            </div>
        );
    }
    // A capture of the live site (1200x750) covers the window, top first; when active it slides
    // to its bottom, like scrolling the page. An older device mockup (`mockup`, or `preferImage`
    // for a site that has changed since) is shown whole on the glow and rises a little instead.
    const contained = project.mockup || project.preferImage;
    const colour = '[@media(hover:hover)]:grayscale group-hover/card:grayscale-0 group-focus-within/card:grayscale-0';
    const img = (
        <img
            src={project.image}
            alt=""
            loading="lazy"
            decoding="async"
            className={contained
                ? `max-h-full max-w-full object-contain drop-shadow-[0_14px_22px_rgba(0,0,0,.35)] ${colour}
                    transition-[transform,filter] duration-700 ease-[var(--pj-ease)] motion-reduce:!transform-none
                    group-hover/card:-translate-y-1 group-hover/card:scale-[1.03] group-focus-within/card:-translate-y-1 group-focus-within/card:scale-[1.03]`
                : `absolute inset-0 h-full w-full object-cover object-top ${colour}
                    transition-[object-position,filter] duration-[2600ms,700ms] ease-[cubic-bezier(.45,0,.2,1),ease]
                    group-hover/card:object-bottom group-focus-within/card:object-bottom motion-reduce:!object-top`}
        />
    );
    const cls = `absolute inset-0 ${contained ? 'grid place-items-center px-[8%] py-[6%]' : 'block'}`;
    if (!project.demo) return <div className={cls}>{img}</div>;
    return (
        <a
            className={cls}
            href={project.demo}
            target="_blank"
            rel="noreferrer"
            aria-label={`${project.name}: ${t('live_site')}`}
            data-cursor-label={t('view_site')}
            tabIndex={-1}
        >
            {img}
        </a>
    );
};

// The site in a small browser window. Only its chrome (dots and address) stays when "Read more" is open.
const CHROME = 34; // px, the title bar
const Window = ({ project, t, open, sliding, dark }) => (
    // `pj-art` is a hook for ProjectTrack's fit(); --pj-art is set by it on short screens.
    <div
        style={open ? { height: CHROME + 2 } : undefined}
        className={`pj-art relative flex-none overflow-hidden rounded-[14px] border border-[color:var(--pj-line-2)] bg-[color:var(--pj-chrome)]
            transition-[transform,box-shadow${sliding ? ',height' : ''}] duration-700 ease-[var(--pj-ease)] motion-reduce:transition-none
            group-hover/card:-translate-y-1 group-hover/card:shadow-[0_26px_44px_-26px_rgba(8,11,23,.6)]
            group-focus-within/card:-translate-y-1 group-focus-within/card:shadow-[0_26px_44px_-26px_rgba(8,11,23,.6)] motion-reduce:!transform-none
            h-[var(--pj-art,clamp(150px,27vh,240px))] max-sm:h-[var(--pj-art,clamp(140px,24vh,200px))]`}
    >
        <div className="flex items-center gap-3 border-b border-[color:var(--pj-line)] px-3.5" style={{ height: CHROME }}>
            <span className="flex flex-none gap-1.5" aria-hidden="true">
                {DOTS.map((lit) => (
                    <i
                        key={lit}
                        className={`h-2 w-2 rounded-full ${lit} [@media(hover:hover)]:bg-[color:var(--pj-dot)]
                            transition-colors duration-500 motion-reduce:transition-none`}
                    />
                ))}
            </span>
            {project.demo && (
                <span className="truncate font-space_mono text-[11px] leading-none text-[color:var(--pj-muted)]">{host(project.demo)}</span>
            )}
        </div>
        {/* The page. isolate: the tint blends with the screenshot only. */}
        <div
            data-cursor-dark={dark ? '' : undefined}
            className="absolute inset-x-0 bottom-0 isolate overflow-hidden bg-[image:var(--pj-art-bg)]"
            style={{ top: CHROME }}
        >
            <Shot project={project} t={t} />
            {project.image && (
                <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-0 bg-[color:var(--pj-tint)] mix-blend-color opacity-0 [@media(hover:hover)]:opacity-100
                        group-hover/card:opacity-0 group-focus-within/card:opacity-0
                        transition-opacity duration-700 motion-reduce:transition-none`}
                />
            )}
        </div>
    </div>
);

// The stack on one row: as many chips as fit, then "+N" (its tooltip names the rest).
// To measure, the row renders every chip once (before paint) and keeps those that fit; it
// measures again whenever its width changes.
function Stack({ tools }) {
    const rowRef = useRef(null);
    const [shown, setShown] = useState(null); // null: measuring

    useLayoutEffect(() => {
        if (shown !== null) return;
        const row = rowRef.current;
        const room = row.clientWidth;
        const ends = [...row.children].map((c) => c.offsetLeft + c.offsetWidth);
        if (!ends.length || ends[ends.length - 1] <= room) { setShown(tools.length); return; }
        let n = 0;
        while (n < ends.length && ends[n] <= room - MORE_CHIP) n++;
        setShown(n);
    }, [shown, tools]);

    useEffect(() => {
        const row = rowRef.current;
        let width = row.clientWidth;
        const ro = new ResizeObserver(() => {
            if (Math.abs(row.clientWidth - width) < 1) return;
            width = row.clientWidth;
            setShown(null);
        });
        ro.observe(row);
        return () => ro.disconnect();
    }, []);

    const count = shown ?? tools.length;
    const rest = tools.slice(count);
    return (
        <ul ref={rowRef} className="m-0 mt-auto flex list-none flex-nowrap gap-1.5 p-0" aria-label="Stack">
            {tools.slice(0, count).map((tool, i) => <ToolChip key={i} tool={tool} />)}
            {shown !== null && rest.length > 0 && (
                <li className={`group/tool ${chip} ${mono}`}>
                    <span aria-hidden="true">+{rest.length}</span>
                    <span className="sr-only">{rest.map((r) => r?.label).join(', ')}</span>
                    <Tip hidden end>{rest.map((r) => r?.label).join(' · ')}</Tip>
                </li>
            )}
        </ul>
    );
}

const ProjectTile = memo(function ProjectTile({ project, index }) {
    const { t } = useTranslation();
    const theme = useTheme();
    const [open, setOpen] = useState(false);
    const [clamped, setClamped] = useState(false);
    // True only while "Read more" opens or closes the window. The height must not animate at
    // any other time: ProjectTrack's fit() reads it to size the window on short screens, and a
    // height still mid-transition made fit() and the transition chase each other forever.
    const [sliding, setSliding] = useState(false);
    const slideTimer = useRef(0);
    useEffect(() => () => clearTimeout(slideTimer.current), []);
    const descRef = useRef(null);
    const descId = useId();
    const wide = project.description.length > WIDE_FROM;

    // Offer "Read more" only when the clamp actually hides text.
    useEffect(() => {
        const el = descRef.current;
        if (!el || open) return;
        const check = () => setClamped(el.scrollHeight > el.clientHeight + 1);
        check();
        const ro = new ResizeObserver(check);
        ro.observe(el);
        return () => ro.disconnect();
    }, [open]);

    // Reading more folds the window down to its title bar, to make room for the text.
    const toggle = () => {
        setSliding(true);
        clearTimeout(slideTimer.current);
        slideTimer.current = setTimeout(() => setSliding(false), 750);
        setOpen((o) => !o);
    };

    // The spotlight follows the pointer across the card.
    const onPointerMove = (e) => {
        const r = e.currentTarget.getBoundingClientRect();
        e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`);
        e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`);
    };

    const link = `group/link inline-flex items-center gap-1.5 border-b border-[color:var(--pj-line-2)] pb-0.5 font-plus_jakarta_sans !text-sm font-bold
        text-[color:var(--pj-text)] transition-colors duration-300 hover:border-[color:var(--pj-accent)] hover:text-[color:var(--pj-text)] motion-reduce:transition-none ${pjFocus}`;

    return (
        // `pj-card` and `is-open` are hooks for ProjectTrack's fit(), not styles.
        <article
            className={`pj-card group/card relative flex flex-none snap-start flex-col overflow-hidden rounded-[26px] p-5
                border border-[color:var(--pj-line)] bg-[color:var(--pj-panel)] shadow-[inset_0_1px_rgba(255,255,255,.04)] backdrop-blur-[14px]
                transition-[border-color,box-shadow] duration-500 ease-[var(--pj-ease)] motion-reduce:transition-none
                hover:border-[color:var(--pj-line-2)] hover:shadow-[0_40px_90px_-40px_rgba(8,11,23,.6),inset_0_1px_rgba(255,255,255,.06)]
                max-sm:w-[82vw] max-sm:rounded-3xl
                ${wide ? 'w-[clamp(320px,40vw,600px)]' : 'w-[clamp(290px,28vw,420px)]'}${open ? ' is-open' : ''}`}
            onPointerMove={onPointerMove}
        >
            {/* A soft light that follows the pointer. */}
            <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-0 opacity-0 transition-opacity duration-[400ms] group-hover/card:opacity-100 motion-reduce:transition-none
                    bg-[radial-gradient(420px_circle_at_var(--mx,50%)_var(--my,0%),var(--pj-spot),transparent_60%)]"
            />

            <div className="relative z-[1] flex min-h-0 flex-1 flex-col">
                <div className="flex min-h-[26px] items-center gap-3">
                    <p className={`m-0 flex min-w-0 items-baseline gap-3 tracking-[0.08em] ${mono}`}>
                        <span className="font-bold text-[color:var(--pj-num)]" aria-hidden="true">{pad(index + 1)}</span>
                        <span className="truncate text-[color:var(--pj-role)]">{project.role}</span>
                    </p>
                    {project.inProgress && (
                        <span className={`ml-auto inline-flex flex-none items-center gap-2 rounded-full bg-[#080B17]/[.86] py-[5px] pl-2 pr-2.5 tracking-[0.04em] text-white ${mono}`}>
                            <i aria-hidden="true" className="h-[7px] w-[7px] rounded-full bg-tertiary shadow-[0_0_0_3px_rgba(251,184,99,.22)] animate-pj-pulse motion-reduce:animate-none" />
                            {t('in_progress')}
                        </span>
                    )}
                </div>

                <h3 className="m-0 mt-2 font-plus_jakarta_sans text-[clamp(22px,1.9vw,28px)] font-bold leading-[1.1] tracking-[-0.03em] text-[color:var(--pj-text)]">
                    {project.name}
                </h3>

                {/* Takes the card's spare height, so the windows line up along a row. */}
                <div className="mt-2.5 flex min-h-0 flex-1 flex-col">
                    <p
                        id={descId}
                        ref={descRef}
                        className={`m-0 max-w-[62ch] text-[15px] leading-[1.55] text-[color:var(--pj-soft)] max-sm:text-sm ${open
                            ? 'min-h-0 overflow-auto'
                            : 'line-clamp-2 [@media(min-height:860px)]:line-clamp-3'}`}
                    >
                        {project.description}
                    </p>
                </div>

                <div className="mt-4">
                    <Window project={project} t={t} open={open} sliding={sliding} dark={theme.tag === 'dark'} />
                </div>

                <div className="mt-4">
                    <Stack tools={project.tools} />
                </div>

                <div className="mt-3.5 flex items-center justify-between gap-4">
                    <div className="flex flex-wrap gap-x-[18px] gap-y-1.5">
                        {project.demo && (
                            <a href={project.demo} target="_blank" rel="noreferrer" className={link}>
                                {t('live_site')}
                                <Arrow />
                            </a>
                        )}
                        {project.code && (
                            <a href={project.code} target="_blank" rel="noreferrer" className={link}>
                                {t('source_code')}
                                <Arrow />
                            </a>
                        )}
                        {!project.demo && !project.code && <span className="font-space_mono text-xs text-[color:var(--pj-muted)]">{t('pj_none')}</span>}
                    </div>
                    {(clamped || open) && (
                        <button
                            type="button"
                            className={`flex-none border-0 bg-transparent p-0 font-plus_jakarta_sans text-[13px] font-bold text-[color:var(--pj-accent)] underline underline-offset-[3px] ${pjFocus}`}
                            aria-expanded={open}
                            aria-controls={descId}
                            onClick={toggle}
                        >
                            {open ? t('read_less') : t('read_more')}
                        </button>
                    )}
                </div>
            </div>
        </article>
    );
});

Tip.propTypes = { children: PropTypes.node, hidden: PropTypes.bool, end: PropTypes.bool };
ToolChip.propTypes = { tool: PropTypes.object };
Shot.propTypes = { project: PropTypes.object.isRequired, t: PropTypes.func.isRequired };
Window.propTypes = { project: PropTypes.object.isRequired, t: PropTypes.func.isRequired, open: PropTypes.bool, sliding: PropTypes.bool, dark: PropTypes.bool };
Stack.propTypes = { tools: PropTypes.array.isRequired };
ProjectTile.propTypes = { project: PropTypes.object.isRequired, index: PropTypes.number.isRequired };

export default ProjectTile;
