// REACT COMPONENTS
import { useRef } from "react";
import { Link } from "react-router-dom";
import PropTypes from "prop-types";

// REACT PLUGIN
import { Trans, useTranslation } from "react-i18next";

// HOOKS
import { useTheme } from "styled-components";

// UTILS
import { FAQ } from "./faqs";

// Colours per theme, set as CSS variables on the section and read by the classes below.
const TONES = {
    dark: {
        "--faq-soft": "#81A6F2",              // blue 300: the heading's second line
        "--faq-rule": "rgba(255,255,255,.12)",
        "--faq-muted": "rgba(255,255,255,.72)",
        "--faq-on": "#FFDD4A",                // the open toggle
        "--faq-on-ink": "#0D1224",
    },
    light: {
        "--faq-soft": "#5185ED",              // blue 400: 3.4:1 on #F5F6F7, fine for display type
        "--faq-rule": "rgba(13,18,36,.12)",
        "--faq-muted": "rgba(13,18,36,.7)",
        "--faq-on": "#2566E8",                // no yellow on light backgrounds (logo guide)
        "--faq-on-ink": "#fff",
    },
};

// index.css forces 13px, weight 600 and no underline on every link (with !important for the underline).
const link = "[font:inherit] !underline !decoration-[color:var(--faq-on)] hover:text-[color:var(--faq-on)]";

// Tags the answers may use in the translation files, e.g. "<contact>the contact page</contact>".
const linksWith = (offset) => {
    const cls = `${link} ${offset}`;
    return {
        projects: <Link to="/projects" className={cls} />,
        contact: <Link to="/contact" className={cls} />,
        resume: <Link to="/resume" className={cls} />,
        experience: <Link to="/experience" className={cls} />,
        mail: <a href="mailto:dev@essijunior.com" className={cls} />,
    };
};
const ANSWER_LINKS = linksWith("underline-offset-[3px]");
const MORE_LINKS = linksWith("underline-offset-4");

const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Shown on the toggle when its answer is open (and not closing).
const on = "group-[[open]:not(.is-closing)]/item";

// One question. Native <details>/<summary>, so it opens with Enter/Space and works without JS;
// the click handler only adds the height animation.
function Item({ id, open }) {
    const { t } = useTranslation();
    const ref = useRef(null);
    const anim = useRef(null);

    const onClick = (e) => {
        const el = ref.current;
        if (!el || reduced() || !el.animate) return; // let the browser toggle it
        e.preventDefault();

        const summary = el.querySelector("summary");
        const closing = el.open && !el.classList.contains("is-closing");
        const from = `${el.offsetHeight}px`;
        anim.current?.cancel();

        if (closing) {
            el.classList.add("is-closing");
            const to = `${summary.offsetHeight}px`;
            anim.current = el.animate({ height: [from, to] }, { duration: 380, easing: "cubic-bezier(.22,.61,.36,1)" });
        } else {
            el.classList.remove("is-closing");
            el.open = true;
            const to = `${el.scrollHeight}px`;
            anim.current = el.animate({ height: [from, to] }, { duration: 480, easing: "cubic-bezier(.22,.61,.36,1)" });
        }
        anim.current.onfinish = () => {
            if (el.classList.contains("is-closing")) el.open = false;
            el.classList.remove("is-closing");
            anim.current = null;
        };
        anim.current.oncancel = () => { anim.current = null; };
    };

    const bar = `absolute left-1/2 top-1/2 h-[1.6px] w-[13px] -translate-x-1/2 -translate-y-1/2 rounded-[1px] bg-current
        transition-transform duration-[350ms] ease-[cubic-bezier(.22,.61,.36,1)] motion-reduce:transition-none`;

    return (
        <details ref={ref} className="group/item overflow-hidden border-b border-[color:var(--faq-rule)]" open={open}>
            <summary
                onClick={onClick}
                className="group/sum flex cursor-pointer list-none items-center justify-between gap-6 py-7 text-[clamp(18px,1.5vw,21px)]
                    font-medium leading-[1.35] tracking-[-0.01em] focus-visible:outline-none max-[900px]:py-[22px]
                    [&::-webkit-details-marker]:hidden"
            >
                <span className="group-focus-visible/sum:underline group-focus-visible/sum:decoration-[color:var(--faq-on)] group-focus-visible/sum:underline-offset-[6px]">
                    {t(`faq_q${id}`)}
                </span>
                {/* The toggle: an outlined + that turns into a filled − when the answer is open.
                    The focus ring is inset: the item clips anything outside. */}
                <i
                    aria-hidden="true"
                    className={`relative h-9 w-9 flex-none rounded-full border border-[color:var(--faq-rule)]
                        transition-colors duration-[350ms] motion-reduce:transition-none
                        group-hover/sum:border-current
                        group-focus-visible/sum:border-[color:var(--faq-on)] group-focus-visible/sum:shadow-[inset_0_0_0_1px_var(--faq-on)]
                        ${on}:border-[color:var(--faq-on)] ${on}:bg-[color:var(--faq-on)] ${on}:text-[color:var(--faq-on-ink)]`}
                >
                    <span className={bar} />
                    <span className={`${bar} rotate-90 ${on}:rotate-0`} />
                </i>
            </summary>
            <p className="m-0 max-w-[62ch] pb-[30px] pr-[60px] text-base leading-[1.7] text-[color:var(--faq-muted)] max-[900px]:pr-0">
                <Trans i18nKey={`faq_a${id}`} components={ANSWER_LINKS} />
            </p>
        </details>
    );
}
Item.propTypes = { id: PropTypes.number.isRequired, open: PropTypes.bool };

// "Good to know": a sticky two-line heading on the left, the questions on the right.
export default function Faq() {
    const theme = useTheme();
    const { t } = useTranslation();

    return (
        <section
            aria-labelledby="ej-faq-h"
            style={TONES[theme.tag] ?? TONES.dark}
            className="mx-auto mb-[clamp(48px,7vw,96px)] mt-[clamp(72px,10vw,140px)] grid w-[90%] grid-cols-[minmax(0,5fr)_minmax(0,7fr)]
                items-start gap-[clamp(32px,6vw,96px)] text-left max-[900px]:grid-cols-1 max-[900px]:gap-9"
        >
            <div className="sticky top-[120px] max-[900px]:static">
                <h2
                    id="ej-faq-h"
                    className="m-0 font-plus_jakarta_sans text-[clamp(38px,4.6vw,66px)] font-bold leading-[1.04] tracking-[-0.03em]
                        [&>span]:block [&>span]:[text-wrap:balance]"
                >
                    <span>{t("faq_title")}</span>
                    <span className="text-[color:var(--faq-soft)]">{t("faq_title2")}</span>
                </h2>
                <p className="mb-0 mt-7 text-base text-[color:var(--faq-muted)]">
                    <Trans i18nKey="faq_more" components={MORE_LINKS} />
                </p>
            </div>
            <div className="border-t border-[color:var(--faq-rule)]">
                {FAQ.map((id, i) => <Item key={id} id={id} open={i === 0} />)}
            </div>
        </section>
    );
}
