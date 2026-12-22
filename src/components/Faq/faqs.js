// Question numbers, in display order. Each one has faq_qN and faq_aN in both translation files.
// To add a question, add both keys (en + fr) and its number here; the FAQPage JSON-LD follows.
export const FAQ = [1, 2, 3, 4, 5, 6, 7];

// Builds the FAQPage schema from the translated strings (link tags stripped).
export const faqSchema = (t) => ({
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQ.map((id) => ({
        "@type": "Question",
        name: t(`faq_q${id}`),
        acceptedAnswer: {
            "@type": "Answer",
            text: t(`faq_a${id}`).replace(/<\/?[a-z]+>/g, ""),
        },
    })),
});
