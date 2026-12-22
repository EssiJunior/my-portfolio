// REACT COMPONENTS
import { memo, useEffect, useId, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import PropTypes from 'prop-types';

// Long descriptions get a wider card, like the reference's wide cards.
const WIDE_FROM = 300;

const pad = (n) => String(n).padStart(2, '0');

const Arrow = () => (
    <svg className="pj-ar" viewBox="0 0 16 16" aria-hidden="true">
        <path d="M4.5 11.5l7-7M5.5 4.5h6v6" />
    </svg>
);

const Shot = ({ project, t }) => {
    if (!project.image) {
        // No screenshot yet: the project's name as a component tag, in the site's code style.
        return (
            <div className="pj-shot pj-shot--empty" aria-hidden="true">
                <code>&lt;{project.name.replace(/[^A-Za-z0-9]+/g, '')} /&gt;</code>
            </div>
        );
    }
    const img = <img src={project.image} alt="" loading="lazy" decoding="async" />;
    // A capture of the live site fills the frame; an older device mockup (`mockup`, or `preferImage`
    // for a site that has changed since) sits inside it.
    const cls = `pj-shot ${project.mockup || project.preferImage ? 'pj-shot--mockup' : 'pj-shot--page'}`;
    if (!project.demo) return <div className={cls}>{img}</div>;
    return (
        <a
            className={cls}
            href={project.demo}
            target="_blank"
            rel="noreferrer"
            aria-label={`${project.name}: ${t('live_site')}`}
            data-cursor-label={t('view_site')}
            tabIndex={-1}
        >
            {img}
        </a>
    );
};

const ProjectTile = memo(function ProjectTile({ project, index }) {
    const { t } = useTranslation();
    const [open, setOpen] = useState(false);
    const [clamped, setClamped] = useState(false);
    const descRef = useRef(null);
    const descId = useId();
    const wide = project.description.length > WIDE_FROM;

    // Offer "Read more" only when the clamp actually hides text.
    useEffect(() => {
        const el = descRef.current;
        if (!el || open) return;
        const check = () => setClamped(el.scrollHeight > el.clientHeight + 1);
        check();
        const ro = new ResizeObserver(check);
        ro.observe(el);
        return () => ro.disconnect();
    }, [open]);

    // The spotlight follows the pointer across the card.
    const onPointerMove = (e) => {
        const r = e.currentTarget.getBoundingClientRect();
        e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`);
        e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`);
    };

    return (
        <article
            className={`pj-card${wide ? ' pj-card--wide' : ''}${open ? ' is-open' : ''}`}
            onPointerMove={onPointerMove}
        >
            <div className="pj-art">
                <Shot project={project} t={t} />
                {project.inProgress && (
                    <span className="pj-status">
                        <i aria-hidden="true" />
                        {t('in_progress')}
                    </span>
                )}
            </div>

            <div className="pj-copy">
                <p className="pj-n" aria-hidden="true">{pad(index + 1)}</p>
                <h3>{project.name}</h3>
                <p className="pj-role">{project.role}</p>
                <p className="pj-desc" id={descId} ref={descRef}>{project.description}</p>
                {(clamped || open) && (
                    <button
                        type="button"
                        className="pj-more"
                        aria-expanded={open}
                        aria-controls={descId}
                        onClick={() => setOpen((o) => !o)}
                    >
                        {open ? t('read_less') : t('read_more')}
                    </button>
                )}

                <ul className="pj-tools" aria-label="Stack">
                    {project.tools.map((tool, i) =>
                        tool?.icon ? (
                            <li key={i} className="pj-tool">
                                {tool.icon}
                                <span className="pj-tip">{tool.label}</span>
                            </li>
                        ) : (
                            <li key={i} className="pj-tool pj-tool--text">{tool?.label}</li>
                        )
                    )}
                </ul>

                <div className="pj-links">
                    {project.demo && (
                        <a href={project.demo} target="_blank" rel="noreferrer">
                            {t('live_site')}
                            <Arrow />
                        </a>
                    )}
                    {project.code && (
                        <a href={project.code} target="_blank" rel="noreferrer">
                            {t('source_code')}
                            <Arrow />
                        </a>
                    )}
                    {!project.demo && !project.code && <span className="pj-none">{t('pj_none')}</span>}
                </div>
            </div>
        </article>
    );
});

Shot.propTypes = { project: PropTypes.object.isRequired, t: PropTypes.func.isRequired };
ProjectTile.propTypes = { project: PropTypes.object.isRequired, index: PropTypes.number.isRequired };

export default ProjectTile;
