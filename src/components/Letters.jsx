// REACT COMPONENTS
import PropTypes from "prop-types";

// A word split into letters that move one after another (22 ms apart), for the "letter roll"
// on hover: the menu links (layouts/Navbar) and the contact form's send button.
// `className` carries the transforms, usually driven by a group-hover variant.
const Letters = ({ text, className = "" }) =>
  [...text].map((c, i) => (
    <span
      key={i}
      className={`inline-block whitespace-pre transition-transform duration-[550ms] ease-[cubic-bezier(0.19,1,0.22,1)] motion-reduce:transition-none ${className}`}
      style={{ transitionDelay: `${i * 22}ms` }}
    >
      {c}
    </span>
  ));

Letters.propTypes = { text: PropTypes.string.isRequired, className: PropTypes.string };
export default Letters;
