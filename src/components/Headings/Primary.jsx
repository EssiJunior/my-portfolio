import { motion } from 'framer-motion';
import { useTheme } from 'styled-components';
import PropTypes from 'prop-types';

// UTILS
import { containerVariants, itemVariants, subTitleVariants } from '../../utils/animation-framer';

// STYLES
import { styles } from "@/styles/styles";

// `level` sets the heading tag: "h1" for a page's main title, "h2" (default) for sections.
// font-plus_jakarta_sans keeps the look it had as a <p>, since h1-h6 default to Space Mono.
const PrimaryHeading = ({ subText, text, className, once = false, level = 'h2' }) => {
    const theme = useTheme()
    const Heading = level === 'h1' ? motion.h1 : motion.h2

    const animation = once
        ? { initial: "hidden", animate: "visible" }
        : { initial: "hidden", whileInView: "visible" }

    return (
        <motion.div
            {...animation}
            {...(once ? {} : { viewport: { once: true, amount: 0.3 } })}
            variants={containerVariants}
            className={`${className} my-10`}>

            <motion.p
                {...animation}
                variants={subTitleVariants}
                className={`${styles.sectionSubText} text-center italic ${theme.global.subHeading}`} >{subText}</motion.p>
            <Heading
                {...animation}
                variants={itemVariants}
                className={`${styles.sectionHeadText} font-plus_jakarta_sans text-center leading-none`}>{text}</Heading>
        </motion.div>
    )
}

PrimaryHeading.propTypes = {
    subText: PropTypes.string,
    text: PropTypes.string.isRequired,
    className: PropTypes.string,
    once: PropTypes.bool,
    level: PropTypes.oneOf(['h1', 'h2']),
};

export default PrimaryHeading;
