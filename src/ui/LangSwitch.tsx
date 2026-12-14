import { useLang } from '../lib/i18n'
import { ui } from './copy'
import './lang.css'

const LANGS = ['en', 'fr'] as const

type LangSwitchProps = {
  className?: string
}

/** EN / FR pair for the menu panel meta grid. */
export default function LangSwitch({ className }: LangSwitchProps) {
  const { lang, setLang, pick } = useLang()
  const label = pick(ui.language)

  return (
    <div className={className ? `lang ${className}` : 'lang'} role="group" aria-label={label}>
      {LANGS.map((code) => (
        <button
          key={code}
          type="button"
          className="lang__btn"
          lang={code}
          aria-pressed={lang === code}
          onClick={() => setLang(code)}
        >
          {code.toUpperCase()}
        </button>
      ))}
    </div>
  )
}
