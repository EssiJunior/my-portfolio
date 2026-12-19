// UTILITIES
import { memo } from 'react';
import { typographyProps } from '@/utils/prop-types';

// STYLE
import './typography.css'

const Typography = memo(function Typography({text, style, isGradient=false, className, as: Tag = 'p'}) {
    return (
        <Tag className={isGradient ? `typography green-text-gradient ${className}`:`typography ${className}`} style={style} >{text}</Tag>
    )
})

Typography.propTypes = typographyProps;
export default Typography
