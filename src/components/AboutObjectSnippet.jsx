// REACT COMPONENTS
import { memo } from "react";
import PropTypes from "prop-types";

// HOOKS
import { useTheme } from "styled-components";

// CUSTOMIZED COMPONENTS
import WindowDots from "./WindowDots";

// UTILS
import { CODE, codeTheme } from "./codeTheme";

// The bio as a JavaScript object in a code editor window (GitHub Light / Dark, see codeTheme.js).
const languages = ["English", "French"];
const skills = ["Next.js", "React.js", "React Native", "Express", "FastAPI", "MySql", "PostgreSQL", "MongoDB", "Docker", "AWS", "CPanel", "OVH", "Git", "GitHub", "GitLab", "Figma", "Canva", "Photoshop"];
const traits = ["hardWorker", "disciplined", "quickLearner", "problemSolver"];

const ind1 = "ml-4 lg:ml-8";
const ind2 = "ml-8 lg:ml-16";
const ind3 = "ml-12 lg:ml-24";

const ListData = ({ data = [], tag }) => (
  <div className={`${ind1} mr-2`}>
    <span className={CODE.text}>{tag}: </span>
    <span className={CODE.punct}>[</span>
    {data.map((item, index) => (
      <span key={index}>
        <span className={CODE.str}>&apos;{item}&apos;</span>
        {index < data.length - 1 && <span className={CODE.punct}>, </span>}
      </span>
    ))}
    <span className={CODE.punct}>],</span>
  </div>
);

ListData.propTypes = {
  data: PropTypes.array,
  tag: PropTypes.string,
};

const AboutObjectSnippet = memo(function AboutObjectSnippet() {
  const theme = useTheme();
  const dark = theme.tag === "dark";

  return (
    <section className="relative flex w-11/12 max-w-2xl flex-col items-center justify-between py-4 lg:py-12">
      <div
        data-cursor-dark={dark ? "" : undefined}
        className={`${CODE.card} w-full`}
        style={codeTheme(theme.tag)}
      >
        <div className={CODE.bar}>
          <WindowDots />
          <span className={`${CODE.file} absolute inset-x-24 text-center`}>me.js</span>
        </div>
        <div className="overflow-hidden px-4 py-4 lg:px-8 lg:py-8">
          <code className="text-xs md:text-sm lg:text-base">
            <div className="blink">
              <span className={`mr-2 ${CODE.kw}`}>const</span>
              <span className={`mr-2 ${CODE.const}`}>me</span>
              <span className={`mr-2 ${CODE.kw}`}>=</span>
              <span className={CODE.punct}>{"{"}</span>
            </div>
            <div>
              <span className={`${ind1} mr-2 ${CODE.text}`}>name:</span>
              <span className={CODE.str}>&apos;NDANG ESSI Pierre Junior&apos;</span>
              <span className={CODE.punct}>,</span>
            </div>
            <div>
              <span className={`${ind1} mr-2 ${CODE.text}`}>nationality:</span>
              <span className={CODE.str}>&apos;Cameroonian&apos;</span>
              <span className={CODE.punct}>,</span>
            </div>
            <div>
              <span className={`${ind1} mr-2 ${CODE.text}`}>role:</span>
              <span className={CODE.str}>&apos;Software Engineer&apos;</span>
              <span className={CODE.punct}>,</span>
            </div>
            <div>
              <span className={`${ind1} mr-2 ${CODE.text}`}>nextRole:</span>
              <span className={CODE.str}>&apos;AI Engineer&apos;</span>
              <span className={`mr-2 ${CODE.punct}`}>,</span>
              <span className={`${CODE.punct} italic`}>{"// in progress"}</span>
            </div>

            <ListData data={languages} tag="languages" />
            <ListData data={skills} tag="skills" />

            {traits.map((trait) => (
              <div key={trait}>
                <span className={`${ind1} mr-2 ${CODE.text}`}>{trait}:</span>
                <span className={CODE.const}>true</span>
                <span className={CODE.punct}>,</span>
              </div>
            ))}
            <div>
              <span className={`${ind1} mr-2 ${CODE.fn}`}>hireable:</span>
              <span className={`mr-1 ${CODE.kw}`}>function</span>
              <span className={CODE.punct}>{"() {"}</span>
            </div>
            <div>
              <span className={`${ind2} mr-2 ${CODE.kw}`}>return</span>
              <span className={CODE.punct}>(</span>
            </div>
            {["hardWorker", "disciplined", "problemSolver"].map((trait) => (
              <div key={trait}>
                <span className={`${ind3} ${CODE.const}`}>this</span>
                <span className={CODE.punct}>.</span>
                <span className={`mr-2 ${CODE.text}`}>{trait}</span>
                <span className={CODE.kw}>&amp;&amp;</span>
              </div>
            ))}
            <div>
              <span className={`${ind3} ${CODE.const}`}>this</span>
              <span className={CODE.punct}>.</span>
              <span className={`mr-2 ${CODE.text}`}>skills.length</span>
              <span className={`mr-2 ${CODE.kw}`}>&gt;=</span>
              <span className={CODE.const}>5</span>
            </div>
            <div><span className={`${ind2} ${CODE.punct}`}>);</span></div>
            <div><span className={`${ind1} ${CODE.punct}`}>{"};"}</span></div>
            <div><span className={CODE.punct}>{"};"}</span></div>
          </code>
        </div>
      </div>
    </section>
  );
});

export default AboutObjectSnippet;
