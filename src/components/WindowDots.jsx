// REACT COMPONENTS
import PropTypes from "prop-types";

// macOS window controls for the code editor cards (AboutObjectSnippet, ProjectsCard).
// `small`: the compact size used in the home project cards on phones.
const WindowDots = ({ small }) => (
  <span className="flex flex-none gap-1.5 lg:gap-2" aria-hidden="true">
    {["bg-[#ff5f57]", "bg-[#febc2e]", "bg-[#28c840]"].map((c) => (
      <i key={c} className={`rounded-full ${c} ${small ? "h-2 w-2 lg:h-3 lg:w-3" : "h-3 w-3"}`} />
    ))}
  </span>
);

WindowDots.propTypes = { small: PropTypes.bool };
export default WindowDots;
