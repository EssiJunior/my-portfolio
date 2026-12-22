// REACT COMPONENTS
import PropTypes from "prop-types";

// HOOKS
import { useTheme } from "styled-components";

// STYLES
import "./pageHeadline.css";

// The opening of every page except Home: a hairline rule with the page's menu number and name,
// then a large statement headline whose lines rise out of a mask one after another.
// `text` is one translated string; "\n" marks the line breaks.
// `align`: "end" puts the label on the left and the headline flush right; "start" stacks both on the left.
export default function PageHeadline({ number, label, text, align = "end", className = "" }) {
    const theme = useTheme();
    const lines = String(text).split("\n");

    return (
        <header
            className={`ej-ph ej-ph--${align} ${className}`}
            style={{ color: theme.colors.text }}
        >
            <span className="ej-ph-rule" aria-hidden="true" />
            <p className="ej-ph-label">
                {number && <span className="ej-ph-num">{number}</span>}
                {label}
            </p>
            <h1 className="ej-ph-title">
                <span className="sr-only">{label}: </span>
                {lines.map((line, i) => (
                    <span key={i} className="ej-ph-ln" aria-hidden="true">
                        <span style={{ "--i": i }}>{line}</span>
                    </span>
                ))}
                <span className="sr-only">{lines.join(" ")}</span>
            </h1>
        </header>
    );
}

PageHeadline.propTypes = {
    number: PropTypes.string,
    label: PropTypes.string.isRequired,
    text: PropTypes.string.isRequired,
    align: PropTypes.oneOf(["start", "end"]),
    className: PropTypes.string,
};
