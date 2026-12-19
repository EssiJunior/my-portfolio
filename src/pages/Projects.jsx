// REACT COMPONENTS IMPORTS
import { memo } from "react";
import { useTranslation } from "react-i18next";
import { VerticalTimeline } from "react-vertical-timeline-component";
import { useTheme } from "styled-components";

// CUSTOMIZED COMPONENTS
import Breadcrumb from "@/components/Breadcrumb";
import SEO from "@/components/SEO/SEO";
import ProjectCard from "@/components/ProjectCard";

// UTILS
import { themeProps } from "@/utils/prop-types";
import { baseURL, projects, realisations } from "@/utils";

// STYLES
import PrimaryHeading from "../components/Headings/Primary";
import { tests } from "../utils";

const Projects = memo(function Projects() {
  const theme = useTheme();

  const { t } = useTranslation();

  return (
    <main
      className="projects py-20 w-full flex flex-col justify-center items-center"
      style={{
        backgroundColor: `${theme.colors.bg}`,
        color: `${theme.colors.text}`,
      }}
    >
      <Breadcrumb label="projects" to="/projects" />
      <SEO
        title="Projects – Web & Mobile Apps by Essi Junior"
        description="Web and mobile projects by Essi Junior: Next.js and FastAPI platforms, client websites and community work, each with its stack and live demo. Explore them."
        name="Essi Junior"
        type="website"
        link={`${baseURL}/projects`}
        breadcrumb="Projects"
      />

      {/* Projects */}
      <aside>
        <PrimaryHeading text={t("projects")} subText={t("p1")} once level="h1" />

        <div className="mt-20 flex flex-col">
          <VerticalTimeline>
            {projects.map((project, index) => (
              <ProjectCard key={`project-${index}`} project={project} />
            ))}
          </VerticalTimeline>
        </div>
      </aside>

      {/* Realisations */}
      <aside>
        <PrimaryHeading text={t("p3")} subText={t("p2")} className={"mt-24"} />

        <div className="mt-20 flex flex-col">
          <VerticalTimeline>
            {realisations.map((project, index) => (
              <ProjectCard
                key={`project-${index}`}
                project={project}
                theme={theme}
              />
            ))}
          </VerticalTimeline>
        </div>
      </aside>

      {/* Others (Community & Tests) */}
      <aside>
        <PrimaryHeading text={t("p4")} subText={t("p5")} className={"mt-24"} />

        <div className="mt-20 flex flex-col">
          <VerticalTimeline>
            {tests.map((project, index) => (
              <ProjectCard
                key={`project-${index}`}
                project={project}
                theme={theme}
              />
            ))}
          </VerticalTimeline>
        </div>
      </aside>

    </main>
  );
})

Projects.propTypes = themeProps;
export default Projects;
