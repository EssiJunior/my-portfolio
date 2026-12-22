// REACT COMPONENTS
import { memo } from "react";
import { Link } from "react-router-dom";

// CUSTOMIZED COMPONENTS
import SEO from "@/components/SEO/SEO";
import PageHeadline from "@/components/Headings/PageHeadline";
import { pageNumber } from "@/components/Headings/pageNumber";
import ResumeViewer from "@/components/ResumeViewer/ResumeViewer";

// REACT PLUGIN
import { useTranslation } from "react-i18next";

// HOOKS
import { useTheme } from "styled-components";

// UTILS
import { themeProps } from '@/utils/prop-types';
import { baseURL } from "@/utils";
import { ICONS } from "@/components/ResumeViewer/icons";

// When public/resume.pdf is replaced, update this date too.
const RESUME_UPDATED = "2026-04-06";
const FILE = "/resume.pdf";
const FILE_NAME = "Essi-Junior-Resume.pdf";

// Each part of the resume has a fuller version somewhere on the site.
const MORE = [
    { to: "/experience", key: "rs_more_exp" },
    { to: "/projects", key: "rs_more_projects" },
    { to: "/about", key: "rs_more_about" },
    { to: "/contact", key: "rs_more_contact" },
];

const Resume = memo(function Resume() {
    const theme = useTheme();
    const { t, i18n } = useTranslation();
    const light = theme.tag === "light";

    const updated = new Intl.DateTimeFormat(i18n.language, { month: "long", year: "numeric" })
        .format(new Date(RESUME_UPDATED));

    return (
        <main className="resume pb-24 w-full min-h-screen" style={{ backgroundColor: theme.colors.bg, color: theme.colors.text }}>
            <SEO
                title="Resume (CV) - Essi Junior, Full-Stack Developer"
                description="View or download the resume of Essi Junior, full-stack developer: skills in React, Next.js, React Native and FastAPI, experience and education in one PDF."
                name="Essi Junior"
                type="website"
                link={`${baseURL}/resume`}
                breadcrumb="Resume"
            />

            <PageHeadline number={pageNumber("/resume")} label={t("resume")} text={t("ph_resume")} align="end" />

            <div className="mx-auto w-full max-w-[1180px] px-4 sm:px-8 grid gap-8 lg:gap-12 lg:grid-cols-[minmax(0,280px)_minmax(0,1fr)] items-start">
                {/* On phones the rail splits: actions above the document, links below it. */}
                <div className="contents lg:flex lg:flex-col lg:gap-7 lg:sticky lg:top-28">
                    <div className="order-1 lg:order-none flex flex-col gap-7">
                        <p className="text-lg leading-relaxed max-w-[46ch]">{t("rs_intro")}</p>

                        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
                            <a
                                href={FILE}
                                download={FILE_NAME}
                                className="inline-flex items-center gap-2 rounded-full bg-[#2566E8] hover:bg-[#2055C1] text-white px-6 py-3 font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary"
                            >
                                <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d={ICONS.download} /></svg>
                                {t("rs_download")}
                            </a>
                            <a
                                href={FILE}
                                target="_blank"
                                rel="noopener"
                                className={`inline-flex items-center gap-2 text-base font-medium !underline underline-offset-4 decoration-1 hover:decoration-2 ${light ? "decoration-[#2566E8]" : "decoration-[#FFDD4A]"}`}
                            >
                                {t("rs_open")}
                                <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={ICONS.open} /></svg>
                            </a>
                        </div>

                        <p className="text-sm opacity-70">{t("rs_updated", { date: updated })}</p>
                    </div>

                    <nav aria-label={t("rs_more")} className={`order-3 lg:order-none border-t pt-6 ${light ? "border-black/10" : "border-white/10"}`}>
                        <h2 className="font-plus_jakarta_sans text-sm font-semibold opacity-70 mb-3">{t("rs_more")}</h2>
                        <ul className="flex flex-col">
                            {MORE.map(({ to, key }) => (
                                <li key={to}>
                                    <Link
                                        to={to}
                                        className={`group flex items-center justify-between gap-4 py-2.5 text-[15px] font-medium border-b ${light ? "border-black/10 hover:text-[#2566E8]" : "border-white/10 hover:text-[#FFDD4A]"} transition-colors`}
                                    >
                                        <span>{t(key)}</span>
                                        <svg className="transition-transform group-hover:translate-x-1" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </nav>
                </div>

                <div className="order-2 lg:order-none min-w-0">
                    <ResumeViewer fileUrl={FILE} fileName={FILE_NAME} />
                </div>
            </div>
        </main>
    );
});

Resume.propTypes = themeProps;
export default Resume;
