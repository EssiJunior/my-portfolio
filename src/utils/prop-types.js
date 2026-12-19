// PROPS BEARER
import PropTypes from 'prop-types';

// PROPS 
export const SEOProps = {
    title: PropTypes.string.isRequired,
    description: PropTypes.string.isRequired,
    name: PropTypes.string.isRequired,
    type: PropTypes.oneOf(['website', 'profile', 'article']),
    link: PropTypes.string.isRequired,
    image: PropTypes.string,
    imageAlt: PropTypes.string,
    breadcrumb: PropTypes.string,
    jsonLd: PropTypes.object,
};

export const lottieProps = {
    animation: PropTypes.object.isRequired,
    width: PropTypes.string
};

export const glowCardProps = {
    identifier: PropTypes.string.isRequired
};

export const themeProps = {
    colors: PropTypes.object,
    hero: PropTypes.object,
    experience: PropTypes.object,
    skills: PropTypes.object,
    contact: PropTypes.object,
    fontSize: PropTypes.string,
    tag: PropTypes.string,
    global: PropTypes.object,
}
export const toggleThemeProps ={
    toggle: PropTypes.func.isRequired,
}
export const buttonProps = {
    text: PropTypes.string,
    width: PropTypes.string,
    icon: PropTypes.object,
    bg: PropTypes.string,
    fontWeight: PropTypes.object,
    borderWidth: PropTypes.string
}

export const experienceCardProps = {
    experience: PropTypes.string,
    theme: PropTypes.object,
}

export const projectCardProps = {
    project: PropTypes.object,
    theme: PropTypes.object,
}

export const languageProps = {
    style: PropTypes.object,
    text: PropTypes.string,
    page: PropTypes.string,
    languageRef: PropTypes.object
}

export const typographyProps = {
    style: PropTypes.object,
    text: PropTypes.string,
    isGradient: PropTypes.bool,
    className: PropTypes.string,
    as: PropTypes.oneOf(['p', 'h1', 'h2', 'span'])
}