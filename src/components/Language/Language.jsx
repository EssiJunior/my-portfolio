// REACT COMPONENT
import { useTranslation } from 'react-i18next';

// CUSTOMIZED COMPONENT
import Typography from '../Typography/Typography';

// PLUGIN (importing it initialises i18next)
import '@/i18n';

// ASSETS
import FR from '@/assets/languages/FR.svg'
import EN from '@/assets/languages/EN.svg'

// UTILITIES
import { languageProps } from '@/utils/prop-types';

// STYLE
import './language.css'

const LANGUAGES = [
  { code: 'fr', name: 'Français', flag: FR },
  { code: 'en', name: 'English', flag: EN },
];

// Reads the language from i18next, so it stays in step with the header's EN/FR switch.
function Language({ style, text = true, languageRef }) {
  const { i18n } = useTranslation();
  const current = (i18n.resolvedLanguage || i18n.language || 'en').slice(0, 2);

  return (
    <div className="lan-back" style={style} id='language' ref={languageRef}>
      {LANGUAGES.map(({ code, name, flag }) => (
        <button
          key={code}
          type="button"
          lang={code}
          aria-label={name}
          aria-pressed={current === code}
          onClick={() => i18n.changeLanguage(code)}
        >
          <img src={flag} alt="" loading='lazy' />
        </button>
      ))}
      {text &&
        <Typography text={current === 'fr' ? 'Français' : 'English'} />
      }
    </div>
  )
}

Language.propTypes = languageProps;
export default Language
