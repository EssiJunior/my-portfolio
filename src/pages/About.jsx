// REACT COMPONENTS
import { memo } from "react";
import { EmailSharp, Phone } from "@mui/icons-material";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { useTheme } from "styled-components";

// CUSTOMIZED COMPONENTS
import SEO from "@/components/SEO/SEO";
import Typography from "@/components/Typography/Typography";
import Button from "@/components/Button/Button";
import PageHeadline from "@/components/Headings/PageHeadline";
import { pageNumber } from "@/components/Headings/pageNumber";
import AboutObjectSnippet from "@/components/AboutObjectSnippet";
import ImageAlbum from "@/components/ImageAlbum";
import Faq from "@/components/Faq/Faq";

// UTILS
import { themeProps } from "@/utils/prop-types";
import { baseURL } from "@/utils";
import { faqSchema } from "@/components/Faq/faqs";

// STYLES
import "@/styles/about.css";

const About = memo(function About() {
  const theme = useTheme();

  const { t } = useTranslation();


  return (
    <motion.main
      className="about-page w-full"
      style={{
        backgroundColor: `${theme.colors.bg}`,
        color: `${theme.colors.text}`,
      }}
    >
      <PageHeadline number={pageNumber("/about")} label={t("about")} text={t("ph_about")} align="end" />

      <section className="about-container flex items-center justify-center flex-col pb-20 px-0 max-w-[1300px] my-0 mx-auto">
        <SEO
          title="About Essi Junior – Full-Stack Developer & IT Instructor"
          description="Meet Essi Junior (NDANG ESSI Pierre Junior), a full-stack developer and IT instructor in Yaoundé. Learn his background, stack and approach, then get in touch."
          name="Essi Junior"
          type="profile"
          link={`${baseURL}/about`}
          breadcrumb="About"
          jsonLd={faqSchema(t)}
        />

        <AboutObjectSnippet />

        <Typography
          text={`_${t("ai")}`}
          style={{
            fontSize: "1.75rem",
            margin: "2rem auto 0 auto",
          }}
          className={`${theme.global.subHeading} font-space_mono italic !w-[90%]`}
        />

        <ImageAlbum />

        <Faq />

        <div className="footer-heading w-[90%] text-start mb-8 mx-0">
          <Typography
            className="gradient__text font-space_mono italic"
            text={`_${t("newsMessage")}`}
          />
          <div className="flex items-center gap-4 mt-8">
            <Link to="/contact" className="pe-4">
              <Button
                text={t("contactMe")}
                bg={theme.tag === "light" ? "black" : "white"}
                color={theme.colors.bg}
                fontWeight={600}
                icon={<EmailSharp sx={{ color: theme.colors.bg }} />}
              />
            </Link>

            <a href="tel:+237690743737">
              <Button
                text={t("callMe")}
                bg={theme.tag === "light" ? "black" : "white"}
                color={theme.colors.bg}
                fontWeight={600}
                icon={<Phone sx={{ color: theme.colors.bg }} />}
              />
            </a>
          </div>
        </div>
      </section>
    </motion.main>
  );
})

About.propTypes = themeProps;
export default About;
