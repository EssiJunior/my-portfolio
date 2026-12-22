// REACT COMPONENTS
import PropTypes from "prop-types";

// HOOKS
import { useTheme } from "styled-components";

// The opening of every page except Home: the page's menu number and name, then a large
// statement headline whose lines rise out of a mask one after another.
// `text` is one translated string; "\n" marks the line breaks.
// `align`: "end" puts the label on the left and the headline flush right; "start" stacks both on the left.
// Side padding matches the header's, so the label sits under the logo.
export default function PageHeadline({ number, label, text, align = "end", className = "" }) {
    const theme = useTheme();
    const lines = String(text).split("\n");
    const end = align === "end";

    return (
        <header
            className={`box-border grid w-full grid-cols-[minmax(0,1fr)] gap-y-[clamp(14px,2.4vh,24px)] text-left
                px-[calc(18px+3.5vw)] pt-[clamp(104px,15vh,160px)] pb-[clamp(40px,7vh,80px)]
                ${end ? "min-[900px]:grid-cols-[minmax(140px,1fr)_auto] min-[900px]:items-start min-[900px]:gap-x-[4vw]" : ""}
                ${className}`}
            style={{ color: theme.colors.text }}
        >
            <p className={`m-0 flex items-baseline gap-3.5 font-space_mono text-sm leading-[1.4] tracking-[0.01em] opacity-85
                ${end ? "min-[900px]:pt-[.5em]" : ""}`}>
                {" "}
            
            </p>
            {/* h1 defaults to Space Mono site-wide; the statement uses the body face */}
            <h1 className={`m-0 font-plus_jakarta_sans text-[clamp(44px,8.6vw,132px)] font-semibold leading-[.96] tracking-[-0.045em]
                ${end ? "min-[900px]:text-right" : ""}`}>
                <span className="sr-only">{label}: </span>
                {lines.map((line, i) => (
                    // Each line is a mask (with room for descenders); its inner span rises into it,
                    // held while the first-load veil is still down (html.ej-hold, see utils/veil.js).
                    <span key={i} className="-mb-[.18em] block overflow-hidden pb-[.18em]" aria-hidden="true">
                        <span
                            className="inline-block animate-ph-rise motion-reduce:animate-none [.ej-hold_&]:[animation-play-state:paused]"
                            style={{ animationDelay: `${120 + i * 110}ms` }}
                        >
                            {line}
                        </span>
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
