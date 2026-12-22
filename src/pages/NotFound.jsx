// REACT COMPONENTS
import { memo } from "react";
import { useMediaQuery } from '@mui/material'
import { Link } from 'react-router-dom';
import { useTranslation } from "react-i18next";
import { useTheme } from "styled-components";

// CUSTOMIZED COMPONENTS
import PageHeadline from "@/components/Headings/PageHeadline";

// ASSETS
import { notFound } from '@/assets/lotties';

// UTILS
import AnimationLottie from '@/utils/animation-lottie';
import "@/i18n"; // this page sits outside Layout, so nothing else has loaded the translations yet


const NotFound = memo(function NotFound() {
    const is_sm = useMediaQuery('(max-width: 990px)')
    const { t } = useTranslation();
    const theme = useTheme();

    return (
        <main className='min-h-dvh flex flex-col' style={{ backgroundColor: theme.colors.bg, color: theme.colors.text }}>
            <PageHeadline label={t("ph_404_label")} text={t("ph_404")} align="start" />

            <div className="flex flex-wrap items-center justify-between gap-8 px-[calc(18px+3.5vw)] pb-16">
                <div className="flex flex-col gap-6 max-w-[46ch]">
                    <p className="text-lg leading-relaxed opacity-80">{t("ph_404_text")}</p>
                    <Link
                        to='/'
                        className='self-start inline-flex items-center gap-2 rounded-full bg-[#2566E8] hover:bg-[#2055C1] text-white !text-base px-6 py-3 transition-colors'
                    >
                        <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5M11 6l-6 6 6 6" /></svg>
                        {t("ph_404_home")}
                    </Link>
                </div>
                <AnimationLottie animation={notFound} width={is_sm ? 280 : 420} margin='0' height={is_sm ? 190 : 260} />
            </div>
        </main>
    );
})

export default NotFound;
