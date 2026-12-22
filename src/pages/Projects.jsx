// REACT COMPONENTS IMPORTS
import { memo } from "react";
import { useTranslation } from "react-i18next";
import { useTheme } from "styled-components";

// CUSTOMIZED COMPONENTS
import SEO from "@/components/SEO/SEO";
import ProjectTrack from "@/components/ProjectTrack/ProjectTrack";
import ProjectChapter from "@/components/ProjectTrack/ProjectChapter";
import useTrackMode from "@/components/ProjectTrack/useTrackMode";
import PageHeadline from "@/components/Headings/PageHeadline";
import { pageNumber } from "@/components/Headings/pageNumber";

// UTILS
import { themeProps } from "@/utils/prop-types";
import { baseURL, projects, realisations, tests } from "@/utils";

/*
 * Three pinned horizontal tracks (projects, realisations, others), each slid sideways by
 * vertical scroll, with a chapter sheet sweeping in between them. See components/ProjectTrack.
 */
const Projects = memo(function Projects() {
  const theme = useTheme();
  const { t } = useTranslation();
  const free = useTrackMode();

  return (
    <main
      className="projects w-full flex flex-col items-center"
      style={{
        backgroundColor: `${theme.colors.bg}`,
        color: `${theme.colors.text}`,
      }}
    >
      <SEO
        title="Projects - Web & Mobile Apps by Essi Junior"
        description="Web and mobile projects by Essi Junior: Next.js and FastAPI platforms, client websites and community work, each with its stack and live demo. Explore them."
        name="Essi Junior"
        type="website"
        link={`${baseURL}/projects`}
        breadcrumb="Projects"
      />

      <PageHeadline number={pageNumber("/projects")} label={t("projects")} text={t("ph_projects")} align="start" />

      <ProjectTrack id="current" title={t("projects")} lede={t("p1")} items={projects} tail={!free} free={free} />

      <ProjectChapter index={2} total={3} title={t("p3")} caption={t("ch_real", { count: realisations.length })} free={free} />
      <ProjectTrack id="realisations" title={t("p3")} lede={t("p2")} items={realisations} tail={!free} free={free} />

      <ProjectChapter index={3} total={3} title={t("p4")} caption={t("ch_others", { count: tests.length })} free={free} />
      <ProjectTrack id="others" title={t("p4")} lede={t("p5")} items={tests} free={free} />
    </main>
  );
});

Projects.propTypes = themeProps;
export default Projects;
