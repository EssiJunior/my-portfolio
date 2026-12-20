// REACT COMPONENTS IMPORTS
import { useRef, Suspense } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import { AnimatePresence } from "framer-motion";

// PAGES (lazy-loaded, preloadable: see utils/routes.js)
import { Home, Experience, Contact, Resume, NotFound, Projects, About } from "@/utils/routes";

// CUSTOMIZED CONTAINERS
// Imported eagerly: every page renders inside Layout, so lazy-loading it only added
// one more round of chunk downloads before anything could appear.
import Layout from "@/layouts/Layout";

// COMPONENTS
import PageLoader from "@/components/PageLoader";

// UTILS
import { toggleThemeProps } from "@/utils/prop-types";

const AnimatedRoutes = ({ toggle }) => {
  const location = useLocation();

  // Utility refs
  const skillsRef = useRef();
  const languageRef = useRef();
  const educationRef = useRef();

  return (
    <AnimatePresence mode="wait">
      <Suspense fallback={<PageLoader />}>
        <Routes location={location} key={location.pathname}>
          <Route path="*" element={<Navigate to="/notfound" replace />} />
          <Route path="/notfound" element={<NotFound />}></Route>
          <Route
            path="/"
            element={
              <Layout
                themeToggler={toggle}
                languageRef={languageRef}
                skillsRef={skillsRef}
                educationRef={educationRef}
              />
            }
          >
            <Route
              index
              element={
                <Home skillsRef={skillsRef} educationRef={educationRef} />
              }
            />
            <Route path="experience" element={<Experience />} />
            <Route path="about" element={<About />} />
            <Route path="contact" element={<Contact />} />
            <Route path="projects" element={<Projects />} />
            <Route path="resume" element={<Resume />} />
          </Route>
        </Routes>
      </Suspense>
    </AnimatePresence>
  );
};

AnimatedRoutes.propTypes = toggleThemeProps;
export default AnimatedRoutes;
