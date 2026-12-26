import { useEffect, useState, type FormEvent } from 'react'
import { LangSelect, ModeChoice } from '../components/Controls'
import { useT } from '../lib/i18n'
import { applyColors, defaultColors, getPrefs, loadSettings, usePrefs, type Colors } from '../lib/prefs'
import { db, profilesById, State, useLoad } from './shared'

const Panel = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <section className="rounded-2xl border border-ink/10 p-4 sm:p-5"><h2 className="mb-3 font-sans text-base font-semibold">{title}</h2>{children}</section>
)

async function save(key: 'theme' | 'maintenance', value: object) {
  const { data, error } = await db.from('site_settings').upsert({ key, value, updated_at: new Date().toISOString() }).select('key')
  if (error || !data.length) return 'Enregistrement refusé. La migration 0004 est-elle exécutée ?'
  await loadSettings()
  return 'Enregistré. Les visiteurs le verront à leur prochain chargement.'
}

const labels: [keyof Colors, string][] = [['lagoon', 'Couleur principale'], ['deep', 'Texte et boutons foncés'], ['sand', 'Boutons d’action'], ['leaf', 'Nature']]

// Contraste WCAG entre deux couleurs hexadécimales.
function contrast(a: string, b: string) {
  const lum = (hex: string) => {
    const [r, g, bl] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl
  }
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

export default function Settings() {
  const t = useT()
  const { settings } = usePrefs()
  const [colors, setColors] = useState(settings.theme)
  const [maintenance, setMaintenance] = useState(settings.maintenance)
  const [notice, setNotice] = useState({ theme: '', maintenance: '' })
  const weak = contrast(colors.deep, '#ffffff') < 4.5 || contrast(colors.deep, colors.sand) < 4.5 || contrast(colors.deep, colors.lagoon) < 4.5

  // Un aperçu non enregistré est annulé en quittant la page.
  useEffect(() => () => applyColors(getPrefs().settings.theme), [])
  const preview = (next: Colors) => {
    setColors(next)
    applyColors(next)
  }
  async function saveMaintenance(e: FormEvent) {
    e.preventDefault()
    if (maintenance.enabled && !settings.maintenance.enabled && !confirm('Masquer le site à tous les visiteurs ?')) return
    setNotice((n) => ({ ...n, maintenance: '…' }))
    const text = await save('maintenance', maintenance)
    setNotice((n) => ({ ...n, maintenance: text }))
  }

  return (
    <div className="grid items-start gap-4 xl:grid-cols-2">
      <Panel title={`${t('Apparence')} · couleurs du site`}>
        <div className="grid gap-2">
          {labels.map(([key, label]) => (
            <label key={key} className="flex items-center justify-between gap-3 text-sm font-medium">{label}
              <input type="color" value={colors[key]} onChange={(e) => preview({ ...colors, [key]: e.target.value })} className="h-11 w-16 cursor-pointer rounded-lg border border-ink/15 bg-surface p-1" />
            </label>
          ))}
        </div>
        {weak && <p role="alert" className="mt-3 rounded-xl bg-amber-50 p-3 text-sm font-semibold text-amber-800">Contraste insuffisant : certains textes seront difficiles à lire.</p>}
        <div className="mt-4 flex flex-wrap gap-2">
          <button className="btn-dark" onClick={async () => { const text = await save('theme', colors); setNotice((n) => ({ ...n, theme: text })) }}>{t('Enregistrer')}</button>
          <button className="btn-ghost" onClick={() => preview(defaultColors)}>Couleurs d’origine</button>
        </div>
        <p role="status" className="mt-2 text-sm font-semibold empty:hidden">{notice.theme}</p>
      </Panel>
      <div className="grid gap-4">
        <Panel title={t('Maintenance')}>
          <form onSubmit={saveMaintenance} className="grid gap-3">
            <label className="flex min-h-11 items-center gap-3 text-sm font-semibold"><input type="checkbox" className="size-5 accent-ink" checked={maintenance.enabled} onChange={(e) => setMaintenance({ ...maintenance, enabled: e.target.checked })} />Activer le mode maintenance</label>
            <label className="text-sm font-semibold">Message affiché<textarea rows={3} maxLength={300} className="field mt-1 !rounded-xl py-2" value={maintenance.message} onChange={(e) => setMaintenance({ ...maintenance, message: e.target.value })} placeholder="Nous revenons très vite." /></label>
            <button className="btn-dark">{t('Enregistrer')}</button>
            <p role="status" className="text-sm font-semibold empty:hidden">{notice.maintenance}</p>
            <p className="text-xs text-ink/55">L’équipe connectée garde l’accès au site.</p>
          </form>
        </Panel>
        <Panel title="Affichage de cet appareil">
          <ModeChoice />
          <label className="mt-3 flex items-center gap-3 text-sm font-medium">{t('Langue')}<LangSelect /></label>
        </Panel>
      </div>
    </div>
  )
}

export function Profile({ userId, email, roles }: { userId: string; email: string; roles: string[] }) {
  const t = useT()
  const load = useState(() => async () => (await profilesById([userId])).get(userId) ?? { full_name: '', phone: '', email })[0]
  const { data, error } = useLoad(load)
  const [notice, setNotice] = useState({ profile: '', password: '' })

  async function saveProfile(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    const { data: done, error: failure } = await db.from('profiles').update({ full_name: String(form.get('full_name')).trim(), phone: String(form.get('phone')).trim() }).eq('id', userId).select('id')
    setNotice((n) => ({ ...n, profile: failure || !done.length ? 'Modification refusée.' : 'Profil enregistré.' }))
  }
  async function savePassword(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    const password = String(new FormData(form).get('password'))
    const { error: failure } = await db.auth.updateUser({ password })
    setNotice((n) => ({ ...n, password: failure ? 'Mot de passe refusé : choisissez-en un autre, plus long.' : 'Mot de passe modifié.' }))
    if (!failure) form.reset()
  }

  return (
    <div className="grid items-start gap-4 xl:grid-cols-2">
      <Panel title={t('Profil')}>
        <State error={error} loading={!data} />
        {data && (
          <form onSubmit={saveProfile} className="grid gap-3">
            <p className="text-sm break-all">{email} · <strong>{roles.join(', ').replaceAll('_', ' ')}</strong></p>
            <label className="text-sm font-semibold">{t('Nom complet')}<input name="full_name" maxLength={100} defaultValue={data.full_name} className="field mt-1 !rounded-xl" /></label>
            <label className="text-sm font-semibold">{t('Téléphone')}<input name="phone" type="tel" maxLength={20} defaultValue={data.phone} className="field mt-1 !rounded-xl" /></label>
            <button className="btn-dark">{t('Enregistrer')}</button>
            <p role="status" className="text-sm font-semibold empty:hidden">{notice.profile}</p>
          </form>
        )}
      </Panel>
      <Panel title={t('Mot de passe')}>
        <form onSubmit={savePassword} className="grid gap-3">
          <label className="text-sm font-semibold">Nouveau mot de passe (12 caractères ou plus)<input name="password" type="password" required minLength={12} autoComplete="new-password" className="field mt-1 !rounded-xl" /></label>
          <button className="btn-dark">{t('Enregistrer')}</button>
          <p role="status" className="text-sm font-semibold empty:hidden">{notice.password}</p>
        </form>
      </Panel>
    </div>
  )
}
