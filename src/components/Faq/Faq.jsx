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

// STYLES
import "./faq.css";

// Tags the answers may use in the translation files, e.g. "<contact>the contact page</contact>".
const LINKS = {
    projects: <Link to="/projects" />,
    contact: <Link to="/contact" />,
    resume: <Link to="/resume" />,
    experience: <Link to="/experience" />,
    mail: <a href="mailto:dev@essijunior.com" />,
};

const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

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

    return (
        <details ref={ref} className="ej-faq-item" open={open}>
            <summary onClick={onClick}>
                <span>{t(`faq_q${id}`)}</span>
                <i aria-hidden="true" />
            </summary>
            <p>
                <Trans i18nKey={`faq_a${id}`} components={LINKS} />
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
        <section className={`ej-faq ej-faq--${theme.tag}`} aria-labelledby="ej-faq-h">
            <div className="ej-faq-head">
                <h2 id="ej-faq-h">
                    <span>{t("faq_title")}</span>
                    <span className="is-soft">{t("faq_title2")}</span>
                </h2>
                <p className="ej-faq-more">
                    <Trans i18nKey="faq_more" components={LINKS} />
                </p>
            </div>
            <div className="ej-faq-list">
                {FAQ.map((id, i) => <Item key={id} id={id} open={i === 0} />)}
            </div>
        </section>
    );
}
