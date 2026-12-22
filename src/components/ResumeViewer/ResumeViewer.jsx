// REACT COMPONENTS
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import PropTypes from "prop-types";

// REACT PLUGIN
import { useTranslation } from "react-i18next";
import { Viewer, SpecialZoomLevel } from "@react-pdf-viewer/core";

// HOOKS
import { useTheme } from "styled-components";

// UTILS
import { ICONS } from "./icons";

// STYLES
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

const Icon = ({ d }) => (
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none"
        stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d={d} />
    </svg>
);
Icon.propTypes = { d: PropTypes.string.isRequired };

// The resume as a document window in the site's "code card" style: dark in both themes,
// with the file name and our own zoom and download controls in the title bar.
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
            className={`rs-window ${ready ? "is-ready" : ""} ${zoomed ? "is-zoomed" : ""}`}
            aria-label={t("rs_doc_label")}
            data-cursor-dark
        >
            <div className="rs-hairline" aria-hidden="true" />
            <div className="rs-bar">
                <div className="rs-dots" aria-hidden="true"><i /><i /><i /></div>
                <p className="rs-file">{fileName}</p>

                <div className="rs-tools">
                    <div className="rs-zoom" role="group" aria-label={t("rs_zoom")}>
                        <button type="button" onClick={() => step(-1)} disabled={!ready || !zoomed}
                            aria-label={t("rs_zoom_out")} title={t("rs_zoom_out")}>
                            <Icon d={ICONS.minus} />
                        </button>
                        <button type="button" className="rs-level" onClick={toFit} disabled={!ready || !zoomed}
                            title={t("rs_fit")} aria-label={`${t("rs_fit")} (${Math.round(level * 100)}%)`}>
                            {zoomed ? `${Math.round(level * 100)}%` : t("rs_fit_short")}
                        </button>
                        <button type="button" onClick={() => step(1)} disabled={!ready || level >= STEPS.at(-1) - 0.01}
                            aria-label={t("rs_zoom_in")} title={t("rs_zoom_in")}>
                            <Icon d={ICONS.plus} />
                        </button>
                    </div>
                    <a className="rs-icon" href={fileUrl} download={fileName}
                        aria-label={t("rs_download")} title={t("rs_download")}>
                        <Icon d={ICONS.download} />
                    </a>
                </div>
            </div>

            <div
                ref={bodyRef}
                className="rs-body"
                style={height ? { height } : undefined}
                {...(zoomed ? { "data-lenis-prevent": "" } : {})}
            >
                {state === "error" ? (
                    <div className="rs-msg">
                        <p>{t("rs_error")}</p>
                        <a href={fileUrl} download={fileName}>{t("rs_download")}</a>
                    </div>
                ) : (
                    <Viewer
                        fileUrl={fileUrl}
                        theme={theme.tag}
                        defaultScale={SpecialZoomLevel.PageWidth}
                        plugins={[plugin]}
                        onDocumentLoad={() => setState("ready")}
                        renderLoader={() => <div className="rs-msg"><p>{t("rs_loading")}</p></div>}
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
