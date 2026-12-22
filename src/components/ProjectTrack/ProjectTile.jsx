// REACT COMPONENTS
import { memo, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import PropTypes from 'prop-types';

// UTILS
import { pjFocus } from './tones';

/*
 * A project card on /projects, built like a poster: the screenshot fills the top of the card and
 * the number, role and name sit on it, over a navy scrim that is near-solid wherever there is
 * text (white on it stays above 12:1 whatever the screenshot shows). The picture area is dark in
 * both themes. Below: the description, the stack on one row, and the links.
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

const Shot = ({ project, t }) => {
    if (!project.image) {
        // No screenshot yet: the project's name as a component tag, in the site's code style.
        return (
            <div className="absolute inset-0 grid place-items-center pb-20" aria-hidden="true">
                <code className="font-space_mono text-[clamp(14px,1.3vw,18px)] text-[#81A6F2]">&lt;{project.name.replace(/[^A-Za-z0-9]+/g, '')} /&gt;</code>
            </div>
        );
    }
    // A capture of the live site (1200x750) spans the full width, pinned to the top: nothing is
    // cropped at the sides, and any height left below it lies under the solid title band.
    // An older device mockup (`mockup`, or `preferImage` for a site that has changed since) is
    // shown whole, on the blue glow, above the title band.
    const contained = project.mockup || project.preferImage;
    const zoom = 'transition-transform duration-[900ms] ease-[var(--pj-ease)] group-hover/card:scale-[1.04] motion-reduce:transition-none';
    const img = (
        <img
            src={project.image}
            alt=""
            loading="lazy"
            decoding="async"
            className={contained
                ? `max-h-full max-w-full object-contain drop-shadow-[0_18px_28px_rgba(0,0,0,.45)] ${zoom}`
                : `absolute inset-x-0 top-0 h-auto w-full origin-top ${zoom}`}
        />
    );
    const cls = `absolute inset-0 ${contained ? 'grid place-items-center px-[7%] pb-[92px] pt-[5%]' : 'block'}`;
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
    const [open, setOpen] = useState(false);
    const [clamped, setClamped] = useState(false);
    const [band, setBand] = useState(0);
    // True only while "Read more" opens or closes the picture. The height must not animate at
    // any other time: ProjectTrack's fit() reads it to size the picture on short screens, and a
    // height still mid-transition made fit() and the transition chase each other forever.
    const [sliding, setSliding] = useState(false);
    const slideTimer = useRef(0);
    useEffect(() => () => clearTimeout(slideTimer.current), []);
    const descRef = useRef(null);
    const bandRef = useRef(null);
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

    // Reading more shrinks the picture to the title band, to make room for the text.
    const toggle = () => {
        if (!open) setBand(Math.ceil((bandRef.current?.offsetHeight || 60) + 36));
        setSliding(true);
        clearTimeout(slideTimer.current);
        slideTimer.current = setTimeout(() => setSliding(false), 650);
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
        // `pj-card`, `is-open` and `pj-art` are hooks for ProjectTrack's fit(), not styles.
        <article
            className={`pj-card group/card relative flex flex-none snap-start flex-col overflow-hidden rounded-[26px]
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

            {/* The picture. --pj-art: set by ProjectTrack on short screens. */}
            <div
                data-cursor-dark
                style={open ? { height: band } : undefined}
                className={`pj-art relative z-[1] flex-none overflow-hidden
                    bg-[radial-gradient(90%_85%_at_50%_15%,#1B4396_0%,#111F43_55%,#080B17_100%)]
                    ${sliding ? 'transition-[height] duration-[600ms] ease-[var(--pj-ease)] motion-reduce:transition-none' : ''}
                    h-[var(--pj-art,clamp(220px,38vh,320px))] max-sm:h-[var(--pj-art,clamp(210px,30vh,260px))]`}
            >
                <Shot project={project} t={t} />

                {project.inProgress && (
                    <span className={`absolute left-4 top-4 z-[2] inline-flex transition-opacity duration-300 ${open ? 'opacity-0' : ''} items-center gap-2 rounded-full bg-[#080B17]/[.86] py-[5px] pl-2 pr-2.5 tracking-[0.04em] text-white backdrop-blur-sm ${mono}`}>
                        <i aria-hidden="true" className="h-[7px] w-[7px] rounded-full bg-tertiary shadow-[0_0_0_3px_rgba(251,184,99,.22)] animate-pj-pulse motion-reduce:animate-none" />
                        {t('in_progress')}
                    </span>
                )}

                {/* The title band: the scrim fades in above the text and is near-solid behind it. */}
                <div
                    className={`pointer-events-none absolute inset-x-0 bottom-0 z-[1] px-5 pb-4 transition-[padding] duration-[600ms] motion-reduce:transition-none ${open
                        ? 'bg-[#080B17]/[.96] pt-5'
                        : 'bg-[linear-gradient(to_top,#080B17_0%,rgba(8,11,23,.94)_50%,rgba(8,11,23,0)_100%)] pt-16'}`}
                >
                    <div ref={bandRef}>
                        <p className={`m-0 flex items-baseline gap-3 tracking-[0.08em] ${mono}`}>
                            <span className="font-bold text-[#FFDD4A]" aria-hidden="true">{pad(index + 1)}</span>
                            <span className="text-[#D8E3FB]">{project.role}</span>
                        </p>
                        <h3 className="m-0 mt-1.5 font-plus_jakarta_sans text-[clamp(21px,1.75vw,27px)] font-bold leading-[1.1] tracking-[-0.03em] text-white
                            [text-shadow:0_1px_12px_rgba(8,11,23,.6)]">
                            {project.name}
                        </h3>
                    </div>
                </div>
            </div>

            <div className="relative z-[1] flex min-h-0 flex-1 flex-col gap-3.5 px-5 pb-5 pt-4">
                <p
                    id={descId}
                    ref={descRef}
                    className={`m-0 max-w-[62ch] text-[15px] leading-[1.55] text-[color:var(--pj-soft)] max-sm:text-sm ${open
                        ? 'min-h-0 overflow-auto'
                        : 'line-clamp-2 [@media(min-height:860px)]:line-clamp-3'}`}
                >
                    {project.description}
                </p>

                <Stack tools={project.tools} />

                <div className="flex items-center justify-between gap-4">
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
Stack.propTypes = { tools: PropTypes.array.isRequired };
ProjectTile.propTypes = { project: PropTypes.object.isRequired, index: PropTypes.number.isRequired };

export default ProjectTile;
