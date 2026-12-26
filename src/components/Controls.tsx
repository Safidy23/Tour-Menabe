import { Monitor, Moon, Sun } from 'lucide-react'
import { useT } from '../lib/i18n'
import { setLang, setMode, usePrefs, type Lang, type Mode } from '../lib/prefs'

export function LangSelect() {
  const { lang } = usePrefs()
  const t = useT()
  return (
    <select aria-label={t('Langue')} value={lang} onChange={(e) => setLang(e.target.value as Lang)} className="abtn !px-2">
      <option value="fr">FR</option>
      <option value="en">EN</option>
      <option value="mg">MG</option>
    </select>
  )
}

const modes: [Mode, typeof Sun, string][] = [['light', Sun, 'Clair'], ['dark', Moon, 'Sombre'], ['system', Monitor, 'Système']]

export function ModeButton() {
  const { mode } = usePrefs()
  const t = useT()
  const index = modes.findIndex((m) => m[0] === mode)
  const [, Icon, label] = modes[index]
  return (
    <button onClick={() => setMode(modes[(index + 1) % 3][0])} className="abtn !size-11 !px-0" aria-label={`Thème : ${t(label)}`} title={t(label)}>
      <Icon size={18} />
    </button>
  )
}

export function ModeChoice() {
  const { mode } = usePrefs()
  const t = useT()
  return (
    <div className="flex flex-wrap gap-2" role="group" aria-label="Thème">
      {modes.map(([value, Icon, label]) => (
        <button key={value} onClick={() => setMode(value)} aria-pressed={mode === value} className={`abtn ${mode === value ? '!border-ink !bg-ink text-surface' : ''}`}><Icon size={17} />{t(label)}</button>
      ))}
    </div>
  )
}
