import { memo } from "react"

// CUSTOMIZED COMPONENTS
import ContactBloc from "@/containers/ContactBloc/ContactBloc"
import SEO from "@/components/SEO/SEO"

// UTILS
import { baseURL } from "@/utils"

const Contact = memo(function Contact() {
    return (
        <main>
            <SEO
                title="Contact Essi Junior – Hire a Full-Stack Developer"
                description="Contact Essi Junior, full-stack web and mobile developer in Cameroon, about a project, a job or a training. Send a message and get a reply quickly."
                name="Essi Junior"
                type="website"
                link={`${baseURL}/contact`}
                breadcrumb="Contact"
            />
            <ContactBloc />
        </main>
    )
})

export default Contact
