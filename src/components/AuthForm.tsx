import { useState, type FormEvent } from 'react'
import { supabase } from '../lib/supabase'

type Mode = 'signin' | 'signup' | 'forgot'

function explain(message: string) {
  if (/invalid login/i.test(message)) return 'E-mail ou mot de passe incorrect.'
  if (/not confirmed/i.test(message)) return 'Confirmez d’abord votre adresse avec le lien reçu par e-mail.'
  if (/rate limit|security purposes/i.test(message)) return 'Trop de tentatives. Patientez quelques minutes.'
  if (/password/i.test(message)) return 'Mot de passe refusé : au moins 8 caractères, différent de l’ancien.'
  return 'L’opération a échoué. Vérifiez vos informations et votre connexion.'
}

export function AuthForm({ reset }: { reset?: boolean }) {
  const [mode, setMode] = useState<Mode>('signin')
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState({ text: '', error: false })

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    const data = new FormData(form)
    const email = String(data.get('email') ?? '').trim()
    const password = String(data.get('password') ?? '')
    const redirect = `${location.origin}/connexion`
    setBusy(true)
    setNotice({ text: '', error: false })
    const auth = supabase!.auth
    const { error } = reset
      ? await auth.updateUser({ password })
      : mode === 'signin'
        ? await auth.signInWithPassword({ email, password })
        : mode === 'signup'
          ? await auth.signUp({ email, password, options: { emailRedirectTo: redirect } })
          : await auth.resetPasswordForEmail(email, { redirectTo: `${location.origin}/compte?mode=nouveau-mot-de-passe` })
    setBusy(false)
    if (!error && !reset && mode === 'signin') await supabase!.rpc('log_session', { event: 'login' })
    if (error) return setNotice({ text: explain(error.message), error: true })
    if (reset) setNotice({ text: 'Mot de passe modifié.', error: false })
    else if (mode === 'signup') setNotice({ text: 'Consultez votre boîte e-mail et ouvrez le lien de confirmation. Si vous avez déjà un compte, connectez-vous.', error: false })
    else if (mode === 'forgot') setNotice({ text: 'Si un compte existe pour cette adresse, un lien vient d’être envoyé.', error: false })
    form.reset()
  }

  const title = reset ? 'Nouveau mot de passe' : { signin: 'Se connecter', signup: 'Créer un compte', forgot: 'Mot de passe oublié' }[mode]
  return (
    <div className="card p-5 sm:p-7">
      <h2 className="text-2xl">{title}</h2>
      <form onSubmit={submit} className="mt-4 grid gap-4">
        {!reset && <label className="font-semibold">E-mail<input name="email" type="email" required autoComplete="email" className="field mt-1.5" /></label>}
        {(reset || mode !== 'forgot') && (
          <label className="font-semibold">Mot de passe
            <input key={mode} name="password" type="password" required minLength={reset || mode === 'signup' ? 8 : undefined} autoComplete={reset || mode === 'signup' ? 'new-password' : 'current-password'} className="field mt-1.5" />
          </label>
        )}
        <button className="btn-primary" disabled={busy}>{busy ? 'Patientez…' : reset ? 'Enregistrer' : title}</button>
      </form>
      <p role="status" className={`mt-3 text-sm font-semibold empty:hidden ${notice.error ? 'text-red-700' : 'text-leaf'}`}>{notice.text}</p>
      {!reset && (
        <div className="mt-3 flex flex-col items-start text-sm font-semibold underline">
          {(['signin', 'signup', 'forgot'] as Mode[]).filter((m) => m !== mode).map((m) => (
            <button key={m} type="button" className="min-h-11" onClick={() => { setMode(m); setNotice({ text: '', error: false }) }}>
              {{ signin: 'J’ai déjà un compte', signup: 'Créer un compte', forgot: 'Mot de passe oublié ?' }[m]}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
