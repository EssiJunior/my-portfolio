/*
 * Colours of the "code editor" windows (AboutObjectSnippet on /about, ProjectsCard on home, and
 * ResumeViewer on /resume), from
 * GitHub's Primer syntax themes: GitHub Light in the light theme, GitHub Dark in the dark one.
 * Set the object inline on the card (style={codeTheme(theme.tag)}); its parts read the variables
 * through the classes in CODE below.
 */
const THEMES = {
    light: {
        '--code-bg': '#ffffff',
        '--code-bar': '#f6f8fa',
        '--code-border': '#d0d7de',
        '--code-text': '#1f2328', // plain text, property names
        '--code-punct': '#656d76', // brackets, quotes, commas
        '--code-kw': '#cf222e', // keywords and operators: const, =, return, &&
        '--code-str': '#0a3069', // strings
        '--code-const': '#0550ae', // numbers, booleans, `this`, the declared name
        '--code-fn': '#8250df', // function names
        '--code-shadow': '0 1px 0 rgba(31, 35, 40, 0.04), 0 24px 48px -28px rgba(31, 35, 40, 0.25)',
        // ResumeViewer: the surface around the sheet, button hover, focus ring, the sheet's shadow
        '--code-desk': '#eaeef2',
        '--code-hover': 'rgba(31, 35, 40, 0.07)',
        '--code-focus': '#0969da',
        '--code-page-shadow': '0 1px 3px rgba(31, 35, 40, 0.12), 0 12px 32px -12px rgba(66, 74, 83, 0.3)',
    },
    dark: {
        '--code-bg': '#0d1117',
        '--code-bar': '#161b22',
        '--code-border': '#30363d',
        '--code-text': '#e6edf3',
        '--code-punct': '#7d8590',
        '--code-kw': '#ff7b72',
        '--code-str': '#a5d6ff',
        '--code-const': '#79c0ff',
        '--code-fn': '#d2a8ff',
        '--code-shadow': '0 24px 48px -28px rgba(0, 0, 0, 0.6)',
        '--code-desk': '#010409',
        '--code-hover': 'rgba(177, 186, 196, 0.12)',
        '--code-focus': '#1f6feb',
        '--code-page-shadow': '0 18px 40px -18px rgba(0, 0, 0, 0.8), 0 0 0 1px rgba(240, 246, 252, 0.06)',
    },
};

export const codeTheme = (tag) => THEMES[tag] ?? THEMES.dark;

// Classes for each part (written out in full so Tailwind generates them).
export const CODE = {
    card: 'overflow-hidden rounded-xl border border-[color:var(--code-border)] bg-[color:var(--code-bg)] shadow-[shadow:var(--code-shadow)] font-space_mono',
    bar: 'relative flex items-center gap-3 border-b border-[color:var(--code-border)] bg-[color:var(--code-bar)] px-4 py-2.5',
    file: 'truncate text-xs text-[color:var(--code-punct)]',
    text: 'text-[color:var(--code-text)]',
    punct: 'text-[color:var(--code-punct)]',
    kw: 'text-[color:var(--code-kw)]',
    str: 'text-[color:var(--code-str)]',
    const: 'text-[color:var(--code-const)]',
    fn: 'text-[color:var(--code-fn)]',
};
