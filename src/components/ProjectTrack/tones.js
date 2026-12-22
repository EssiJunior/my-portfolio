/*
 * Colours of the project tracks and chapters, per theme. ProjectTrack and ProjectChapter set them
 * as CSS variables on their root, and the Tailwind classes read them (`bg-[color:var(--pj-panel)]`).
 * Yellow only on dark or blue surfaces, per the logo guide.
 */
const shared = {
    '--pj-ease': 'cubic-bezier(0.2, 0.7, 0.2, 1)',
    // Side padding: follows the page margin, then centres a 1856px row on very wide screens.
    '--pj-pad': 'max(clamp(20px, 5vw, 72px), calc(50vw - 928px))',
};

const TONES = {
    dark: {
        ...shared,
        '--pj-panel': 'rgba(17, 31, 67, 0.55)',
        '--pj-deep': 'rgba(8, 11, 23, 0.55)',
        '--pj-line': 'rgba(238, 243, 253, 0.09)',
        '--pj-line-2': 'rgba(238, 243, 253, 0.2)',
        '--pj-text': '#fff',
        '--pj-soft': '#D8E3FB',
        '--pj-muted': '#81A6F2',
        '--pj-accent': '#FFDD4A',
        '--pj-glow-a': 'rgba(37, 102, 232, 0.2)',
        '--pj-glow-b': 'rgba(255, 221, 74, 0.07)',
        '--pj-spot': 'rgba(255, 221, 74, 0.1)',
        '--pj-lead': '#FFDD4A',
    },
    light: {
        ...shared,
        '--pj-panel': '#fff',
        '--pj-deep': '#EEF3FD',
        '--pj-line': 'rgba(13, 18, 36, 0.08)',
        '--pj-line-2': 'rgba(13, 18, 36, 0.18)',
        '--pj-text': '#0D1224',
        '--pj-soft': '#16306B',
        '--pj-muted': '#46536F',
        '--pj-accent': '#2566E8',
        '--pj-glow-a': 'rgba(37, 102, 232, 0.1)',
        '--pj-glow-b': 'rgba(81, 133, 237, 0.08)',
        '--pj-spot': 'rgba(37, 102, 232, 0.07)',
        '--pj-lead': '#81A6F2',
    },
};

export const pjTones = (tag) => TONES[tag] ?? TONES.dark;

// Keyboard focus ring shared by the links and buttons of a track.
export const pjFocus = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-[color:var(--pj-accent)]';
