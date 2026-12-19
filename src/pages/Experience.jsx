// REACT COMPONENTS IMPORTS
import { memo } from "react"
import { VerticalTimeline } from "react-vertical-timeline-component";
import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { useTheme } from "styled-components";

// CUSTOMIZED COMPONENTS
import ExperienceCard from "@/components/ExperienceCard";
import SEO from "@/components/SEO/SEO";
import Breadcrumb from "@/components/Breadcrumb";

// UTILITIES
import { textVariant } from "@/utils/motion";
import { themeProps } from "@/utils/prop-types";
import { baseURL, experiences } from "@/utils";

// STYLES
import { styles } from "@/styles/styles";
import PrimaryHeading from "../components/Headings/Primary";

const Experience = memo(function Experience() {
  const theme = useTheme();
  const { t } = useTranslation();

  return (
    <motion.main
      className="experience-page py-20 w-full flex flex-col justify-center items-center"
      style={{
        backgroundColor: `${theme.colors.bg}`,
        color: `${theme.colors.text}`,
      }}
    >
      <Breadcrumb label="experience" to="/experience" />

      <SEO
        title="Experience – Essi Junior, Full-Stack Developer"
        description="Essi Junior's work history as a software engineer, JavaScript and Python developer and IT instructor since 2021, with roles and responsibilities. Read more."
        name="Essi Junior"
        type="website"
        link={`${baseURL}/experience`}
        breadcrumb="Experience"
      />


      <PrimaryHeading text={t("e2")} subText={t("e1")} once level="h1" />

      <div className="mt-20 flex flex-col">
        <VerticalTimeline>
          {experiences(t).map((experience, index) => (
            <ExperienceCard
              key={`experience-${index}`}
              experience={experience}
            />
          ))}
        </VerticalTimeline>
      </div>
    </motion.main>
  );
})

Experience.propTypes = themeProps;
export default Experience;