// REACT COMPONENTS
import { memo } from "react";

// HOOKS
import { useTheme } from "styled-components";

// CUSTOMIZED CONTAINERS
import Hero from "@/containers/Hero/Hero";
import About from "@/containers/About/About";
import Experience from "@/containers/Experience";
import Skills from "@/containers/Skills";
import Education from "@/containers/Education";
import Projects from "@/containers/Projects";
import ContactBloc from "@/containers/ContactBloc/ContactBloc";

// CUSTOMIZED COMPONENTS
import SEO from "@/components/SEO/SEO";

// UTILITIES
import { themeProps } from "@/utils/prop-types";
import { baseURL } from "@/utils";

const Home = memo(function Home({ skillsRef, educationRef }) {
  const theme = useTheme();

  return (
    <main
      className="home"
      style={{
        backgroundColor: `${theme.colors.bg}`,
        color: `${theme.colors.text}`,
      }}
    >
      <SEO
        title="Essi Junior – Full-Stack Developer (React, Next.js)"
        description="Essi Junior is a full-stack web and mobile developer in Cameroon building with React, Next.js, React Native and FastAPI. See projects, experience and contact."
        name="Essi Junior"
        type="website"
        link={`${baseURL}/`}
        jsonLd={{
          "@context": "https://schema.org",
          "@type": "ProfilePage",
          "@id": `${baseURL}/#profilepage`,
          url: `${baseURL}/`,
          name: "Essi Junior – Full-Stack Developer",
          mainEntity: { "@id": `${baseURL}/#person` },
          dateModified: "2026-12-19",
        }}
      />

      <Hero />
      <About />
      <Experience />
      <Skills skillsRef={skillsRef} />
      <Education educationRef={educationRef} />
      <Projects />
      <ContactBloc />
    </main>
  );
})

Home.propTypes = themeProps;
export default Home;