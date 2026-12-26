import { Heart } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { useT } from '../lib/i18n'
import { useSession } from '../lib/supabase'

export default function Subscribe() {
  const t = useT()
  const [notice, setNotice] = useState('')
  const [done, setDone] = useState(() => localStorage.getItem('mt-abonne') === '1')
  const session = useSession()
  // Visiteur connecté : son adresse est déjà remplie, un appui sur le cœur suffit.
  const account = session?.user.email ?? ''
  const url = import.meta.env.VITE_SUPABASE_URL
  const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY
  if (!url || !key) return null

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    const email = String(new FormData(form).get('email')).trim().toLowerCase()
    try {
      const res = await fetch(`${url}/rest/v1/subscribers`, { method: 'POST', headers: { apikey: key, 'Content-Type': 'application/json', Prefer: 'return=minimal' }, body: JSON.stringify({ email }) })
      // 409 : adresse déjà inscrite. Même réponse pour ne pas révéler qui est abonné.
      if (!res.ok && res.status !== 409) throw new Error()
      setNotice('Merci, votre adresse est enregistrée.')
      form.reset()
      localStorage.setItem('mt-abonne', '1')
      setDone(true)
    } catch {
      setNotice('Inscription impossible pour le moment.')
    }
  }

  return (
    <div>
      <p className="font-display text-xl">{t('Recevoir nos nouvelles')}</p>
      <form onSubmit={submit} className="mt-2 flex max-w-md flex-wrap gap-2">
        <input key={account} defaultValue={account} name="email" type="email" required maxLength={200} autoComplete="email" aria-label={t('E-mail')} placeholder={t('E-mail')} className="min-h-12 min-w-48 flex-1 rounded-full bg-surface px-4 text-base text-ink" />
        <button className="btn-primary gap-2">
          <Heart size={20} aria-hidden className={done ? 'fill-current' : ''} />
          {done ? 'Abonné' : t('S’abonner')}
        </button>
      </form>
      <p className="mt-2 text-xs text-white/60">En vous abonnant, vous acceptez de recevoir nos actualités. Pour vous désinscrire, contactez l’agence.</p>
      <p role="status" className="mt-1 text-sm font-semibold text-sand empty:hidden">{notice}</p>
    </div>
  )
}
