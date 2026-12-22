import { memo } from "react"

// CUSTOMIZED COMPONENTS
import ContactBloc from "@/containers/ContactBloc/ContactBloc"
import SEO from "@/components/SEO/SEO"
import PageHeadline from "@/components/Headings/PageHeadline"
import { pageNumber } from "@/components/Headings/pageNumber"

// REACT PLUGIN
import { useTranslation } from "react-i18next"
import { useTheme } from "styled-components"

// UTILS
import { baseURL } from "@/utils"

const Contact = memo(function Contact() {
    const { t } = useTranslation()
    const theme = useTheme()

    return (
        <main style={{ backgroundColor: theme.colors.bg }}>
            <SEO
                title="Contact Essi Junior – Hire a Full-Stack Developer"
                description="Contact Essi Junior, full-stack web and mobile developer in Cameroon, about a project, a job or a training. Send a message and get a reply quickly."
                name="Essi Junior"
                type="website"
                link={`${baseURL}/contact`}
                breadcrumb="Contact"
            />
            <PageHeadline number={pageNumber("/contact")} label={t("contact")} text={t("ph_contact")} align="start" />
            <ContactBloc />
        </main>
    )
})

export default Contact
