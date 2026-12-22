// REACT COMPONENTS
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import PropTypes from "prop-types";

// REACT PLUGIN
import { useTranslation } from "react-i18next";
import { Viewer, SpecialZoomLevel } from "@react-pdf-viewer/core";

// HOOKS
import { useTheme } from "styled-components";

// CUSTOMIZED COMPONENTS
import WindowDots from "@/components/WindowDots";

// UTILS
import { ICONS } from "./icons";
import { codeTheme } from "@/components/codeTheme";

// STYLES
// Only the PDF library's own elements (.rpv-core__*) are styled there; everything else is Tailwind.
import "./resumeViewer.css";

// Zoom steps, as multiples of the "fit to width" scale. 1 = the page fills the window.
const STEPS = [1, 1.25, 1.5, 2, 2.5, 3];

// A minimal in-house plugin: it hands us the viewer's zoom function and reports the scale.
// (The official zoom/toolbar plugins are only transitive dependencies, so we don't import them.)
function useZoomPlugin(onScale) {
    const zoomRef = useRef(null);
    const onScaleRef = useRef(onScale);
    onScaleRef.current = onScale;

    const plugin = useMemo(() => ({
        install: (fns) => { zoomRef.current = fns.zoom; },
        uninstall: () => { zoomRef.current = null; },
        onViewerStateChange: (state) => {
            onScaleRef.current(state.scale);
            return state;
        },
    }), []);

    const zoom = useCallback((scale) => zoomRef.current?.(scale), []);
    return { plugin, zoom };
}

// Title-bar buttons, in the window's GitHub colours (--code-* from codeTheme.js) with GitHub's blue focus ring.
const focus = "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--code-focus)]";
const zoomBtn = `inline-grid h-[34px] min-w-[34px] place-items-center rounded-full bg-transparent text-[color:var(--code-text)]
    transition-[background-color,color,opacity] duration-200 enabled:hover:bg-[color:var(--code-hover)] disabled:cursor-default disabled:opacity-[.38] ${focus}`;

const Icon = ({ d }) => (
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none"
        stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d={d} />
    </svg>
);
Icon.propTypes = { d: PropTypes.string.isRequired };

// The resume as a document window in the site's "code card" style: GitHub Light in the light
// theme, GitHub Dark in the dark one (codeTheme.js), with the file name and our own zoom and
// download controls in the title bar, and the sheet on a grey desk like GitHub's file viewer.
export default function ResumeViewer({ fileUrl, fileName }) {
    const theme = useTheme();
    const { t } = useTranslation();

    const [scale, setScale] = useState(null);
    const [fit, setFit] = useState(null);      // the scale at which the page fills the width
    const [state, setState] = useState("loading"); // loading | ready | error
    const [height, setHeight] = useState(null);   // the window body's height, measured at fit
    const fitMode = useRef(true);
    const bodyRef = useRef(null);

    const onScale = useCallback((s) => {
        setScale((prev) => (prev === s ? prev : s));
        if (fitMode.current) setFit(s);
    }, []);
    const { plugin, zoom } = useZoomPlugin(onScale);

    // Keep the frame exactly one page tall at the fit scale, so the page sits in it with no
    // inner scroll; zooming in then magnifies inside the same frame.
    const measure = useCallback(() => {
        const body = bodyRef.current;
        const page = body?.querySelector(".rpv-core__inner-page");
        if (!page || !fitMode.current) return;
        const cs = getComputedStyle(body);
        const pad = (parseFloat(cs.paddingTop) || 0) + (parseFloat(cs.paddingBottom) || 0);
        setHeight(Math.ceil(page.getBoundingClientRect().height + pad));
    }, []);

    useEffect(() => {
        if (state !== "ready") return;
        const id = requestAnimationFrame(measure);
        return () => cancelAnimationFrame(id);
    }, [state, fit, measure]);

    // Re-fit when the window changes width (rotation, resize, rail collapsing).
    useEffect(() => {
        const el = bodyRef.current;
        if (!el || state !== "ready") return;
        let last = el.clientWidth;
        const ro = new ResizeObserver(() => {
            if (Math.abs(el.clientWidth - last) < 2) return;
            last = el.clientWidth;
            if (fitMode.current) zoom(SpecialZoomLevel.PageWidth);
        });
        ro.observe(el);
        return () => ro.disconnect();
    }, [state, zoom]);

    const level = fit && scale ? scale / fit : 1;
    const step = (dir) => {
        if (!fit) return;
        const i = STEPS.findIndex((s) => s >= level - 0.01);
        const next = dir > 0
            ? STEPS.find((s) => s > level + 0.01)
            : [...STEPS].reverse().find((s) => s < level - 0.01);
        const target = next ?? STEPS[Math.max(0, Math.min(i, STEPS.length - 1))];
        fitMode.current = target === 1;
        zoom(target === 1 ? SpecialZoomLevel.PageWidth : fit * target);
    };
    const toFit = () => {
        fitMode.current = true;
        zoom(SpecialZoomLevel.PageWidth);
    };

    const zoomed = level > 1.01;
    const ready = state === "ready";

    return (
        <section
            className="relative w-full overflow-clip rounded-[14px] border border-[color:var(--code-border)] bg-[color:var(--code-desk)]
                text-[color:var(--code-text)] shadow-[shadow:var(--code-shadow)] max-sm:rounded-[10px]"
            style={codeTheme(theme.tag)}
            data-rs-ready={ready ? "" : undefined}
            aria-label={t("rs_doc_label")}
            data-cursor-dark={theme.tag === "dark" ? "" : undefined}
        >
            {/* Title bar: sticks under the header while the page scrolls past the sheet. */}
            <div className="sticky top-0 z-[2] grid grid-cols-[1fr_auto_1fr] items-center gap-3 border-b border-[color:var(--code-border)]
                bg-[color:var(--code-bar)] py-2.5 pl-[18px] pr-3.5 max-sm:grid-cols-[auto_1fr] max-sm:py-2 max-sm:pl-3 max-sm:pr-2">
                <span className="max-sm:hidden"><WindowDots /></span>
                <p className="m-0 whitespace-nowrap font-space_mono text-sm text-[color:var(--code-text)] max-sm:text-xs">{fileName}</p>

                <div className="flex items-center gap-2 justify-self-end">
                    {/* Hidden on phones: they pinch-zoom natively. */}
                    <div className="flex items-center rounded-full border border-[color:var(--code-border)] bg-[color:var(--code-bg)] p-0.5 max-sm:hidden" role="group" aria-label={t("rs_zoom")}>
                        <button type="button" className={zoomBtn} onClick={() => step(-1)} disabled={!ready || !zoomed}
                            aria-label={t("rs_zoom_out")} title={t("rs_zoom_out")}>
                            <Icon d={ICONS.minus} />
                        </button>
                        <button type="button" className={`${zoomBtn} !min-w-[52px] px-2 font-space_mono text-xs tabular-nums disabled:!opacity-70`} onClick={toFit} disabled={!ready || !zoomed}
                            title={t("rs_fit")} aria-label={`${t("rs_fit")} (${Math.round(level * 100)}%)`}>
                            {zoomed ? `${Math.round(level * 100)}%` : t("rs_fit_short")}
                        </button>
                        <button type="button" className={zoomBtn} onClick={() => step(1)} disabled={!ready || level >= STEPS.at(-1) - 0.01}
                            aria-label={t("rs_zoom_in")} title={t("rs_zoom_in")}>
                            <Icon d={ICONS.plus} />
                        </button>
                    </div>
                    <a className={`inline-grid h-[38px] w-[38px] place-items-center rounded-full border border-[color:var(--code-border)] bg-[color:var(--code-bg)]
                        text-[color:var(--code-text)] transition-colors duration-200 hover:bg-[color:var(--code-hover)] hover:text-[color:var(--code-text)] ${focus}`} href={fileUrl} download={fileName}
                        aria-label={t("rs_download")} title={t("rs_download")}>
                        <Icon d={ICONS.download} />
                    </a>
                </div>
            </div>

            <div
                ref={bodyRef}
                // The desk the sheet lies on. Until the PDF is measured it holds an A4-shaped space.
                className={`rs-body relative p-[clamp(10px,2.4vw,28px)] ${height ? "" : "aspect-[595.5/842.25]"}`}
                style={height ? { height } : undefined}
                {...(zoomed ? { "data-lenis-prevent": "" } : {})}
            >
                {state === "error" ? (
                    <div className="absolute inset-0 grid place-content-center gap-3.5 p-6 text-center text-[15px] text-[color:var(--code-punct)]">
                        <p>{t("rs_error")}</p>
                        <a href={fileUrl} download={fileName}
                            className={`justify-self-center text-[color:var(--code-focus)] hover:text-[color:var(--code-focus)] [font:inherit] !underline underline-offset-4 ${focus}`}>
                            {t("rs_download")}
                        </a>
                    </div>
                ) : (
                    <Viewer
                        fileUrl={fileUrl}
                        theme={theme.tag}
                        defaultScale={SpecialZoomLevel.PageWidth}
                        plugins={[plugin]}
                        onDocumentLoad={() => setState("ready")}
                        renderLoader={() => <div className="absolute inset-0 grid place-content-center gap-3.5 p-6 text-center text-[15px] text-[color:var(--code-punct)]"><p>{t("rs_loading")}</p></div>}
                        renderError={() => { queueMicrotask(() => setState("error")); return <span />; }}
                    />
                )}
            </div>
        </section>
    );
}

ResumeViewer.propTypes = {
    fileUrl: PropTypes.string.isRequired,
    fileName: PropTypes.string.isRequired,
};
