// REACT COMPONENT
import { memo } from 'react';

// HELMET (HTML head tag)
import { Helmet } from 'react-helmet-async';

// UTILITIES
import { SEOProps } from '@/utils/prop-types';
import { baseURL, ogImage } from '@/utils';

// Serialize JSON-LD safely: escaping "<" stops a "</script>" in the data from closing the tag.
const toJsonLd = (data) => JSON.stringify(data).replace(/</g, '\\u003c');

const SEO = memo(function SEO({
    title,
    description,
    name,
    type = 'website',
    link,
    image = ogImage,
    imageAlt = 'Essi Junior, full-stack developer',
    breadcrumb,
    jsonLd,
}) {
    const schemas = [];
    if (breadcrumb) {
        schemas.push({
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            itemListElement: [
                { '@type': 'ListItem', position: 1, name: 'Home', item: `${baseURL}/` },
                { '@type': 'ListItem', position: 2, name: breadcrumb, item: link },
            ],
        });
    }
    if (jsonLd) schemas.push(jsonLd);

    return (
        <Helmet>
            { /* Standard metadata tags */ }
                <title>{title}</title>
                <meta name='description' content={description} />
                <meta name='author' content={name} />
                <link rel="canonical" href={link} />
            { /* End standard metadata tags */ }

            { /* Open Graph tags */ }
                <meta property="og:site_name" content="Essi Junior" />
                <meta property="og:locale" content="en_US" />
                <meta property="og:type" content={type} />
                <meta property="og:url" content={link} />
                <meta property="og:title" content={title} />
                <meta property="og:description" content={description} />
                <meta property="og:image" content={image} />
                <meta property="og:image:alt" content={imageAlt} />
                {image === ogImage && <meta property="og:image:width" content="1200" />}
                {image === ogImage && <meta property="og:image:height" content="630" />}
            { /* End Open Graph tags */ }

            { /* Twitter tags */ }
                <meta name="twitter:card" content="summary_large_image" />
                <meta name="twitter:site" content="@EssiJunior7" />
                <meta name="twitter:creator" content="@EssiJunior7" />
                <meta name="twitter:title" content={title} />
                <meta name="twitter:description" content={description} />
                <meta name="twitter:image" content={image} />
                <meta name="twitter:image:alt" content={imageAlt} />
            { /* End Twitter tags */ }

            {schemas.map((schema, i) => (
                <script key={i} type="application/ld+json">{toJsonLd(schema)}</script>
            ))}
        </Helmet>
    )
})

SEO.propTypes = SEOProps;
export default SEO;
