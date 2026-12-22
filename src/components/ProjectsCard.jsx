// REACT COMPONENT
import React, { memo } from 'react';
import { useTranslation } from 'react-i18next';

// HOOKS
import { useTheme } from 'styled-components';

// CUSTOMIZED COMPONENT
import WindowDots from './WindowDots';

// UTILS
import { projectCardProps } from '@/utils/prop-types';
import { CODE, codeTheme } from './codeTheme';

// A home-page project as a JavaScript object in a code editor window
// (GitHub Light / Dark, see codeTheme.js). The project's name is the window's title.
const ind = 'ml-4 lg:ml-8 mr-2';
// Links: the code's size and weight, underlined on hover, in their own colour. index.css styles
// every link (13px, 600, no underline !important, blue on hover), hence the overrides.
const link = `${CODE.str} !text-[length:inherit] !font-normal underline-offset-2 hover:!text-[color:var(--code-str)] hover:!underline break-all`;

const ProjectsCard = memo(function ProjectsCard({ project }) {
    const { t } = useTranslation();
    const theme = useTheme();

    return (
        <div
            data-cursor-dark={theme.tag === 'dark' ? '' : undefined}
            className={`${CODE.card} relative w-full`}
            style={codeTheme(theme.tag)}
        >
            <div className={`${CODE.bar} py-3 lg:py-4`}>
                <WindowDots small />
                <p className={`m-0 flex-1 truncate pr-10 text-center text-sm font-bold lg:text-lg ${CODE.text}`}>{project.name}</p>
            </div>
            <div className="overflow-hidden px-4 py-4 lg:px-8 lg:py-8">
                <code className="text-xs md:text-sm lg:text-base">
                    <div className="blink">
                        <span className={`mr-2 ${CODE.kw}`}>const</span>
                        <span className={`mr-2 ${CODE.const}`}>{t('pr')}</span>
                        <span className={`mr-2 ${CODE.kw}`}>=</span>
                        <span className={CODE.punct}>{'{'}</span>
                    </div>
                    <div>
                        <span className={`${ind} ${CODE.text}`}>{t('nameP')}:</span>
                        <span className={CODE.str}>&apos;{project.name}&apos;</span>
                        <span className={CODE.punct}>,</span>
                    </div>
                    <div className={ind}>
                        <span className={CODE.text}>{t('tools')}: </span>
                        <span className={CODE.punct}>[</span>
                        {project.tools.map((tag, i) => (
                            <React.Fragment key={i}>
                                <span className={CODE.str}>&apos;{tag.label}&apos;</span>
                                {project.tools.length - 1 !== i && <span className={CODE.punct}>, </span>}
                            </React.Fragment>
                        ))}
                        <span className={CODE.punct}>],</span>
                    </div>
                    <div>
                        <span className={`${ind} ${CODE.text}`}>{t('role')}:</span>
                        <span className={CODE.str}>&apos;{project.role}&apos;</span>
                        <span className={CODE.punct}>,</span>
                    </div>
                    <div className={ind}>
                        <span className={CODE.text}>{t('description')}: </span>
                        <span className={CODE.str}>&apos;{project.description}&apos;</span>
                        <span className={CODE.punct}>,</span>
                    </div>
                    {project.demo !== '' && (
                        <div className={ind}>
                            <span className={CODE.text}>{t('demo')}: </span>
                            <a className={link} href={project.demo} target="_blank" rel="noreferrer">&apos;{project.demo}&apos;</a>
                            <span className={CODE.punct}>,</span>
                        </div>
                    )}
                    {project.code !== '' && (
                        <div className={ind}>
                            <span className={CODE.text}>{t('code')}: </span>
                            <a className={link} href={project.code} target="_blank" rel="noreferrer">&apos;{project.code}&apos;</a>
                            <span className={CODE.punct}>,</span>
                        </div>
                    )}
                    <div><span className={CODE.punct}>{'};'}</span></div>
                </code>
            </div>
        </div>
    );
});

ProjectsCard.propTypes = projectCardProps;
export default ProjectsCard;
