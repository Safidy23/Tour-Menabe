import { zodResolver } from '@hookform/resolvers/zod'
import { Check, CheckCircle2, ChevronLeft, Copy, FileText, Mail, MessageCircle, Minus, Plus } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useSearchParams } from 'react-router-dom'
import Steps from '../components/Steps'
import { useTitle } from '../components/ui'
import { EMAIL, WHATSAPP } from '../config'
import { activities, ariary, foreign } from '../data/content'
import { useCatalog } from '../lib/catalog'
import { bookingSchema, buildSummary, tomorrow, type BookingValues } from '../lib/booking'
import { clearDraft, loadDraft, saveDraft } from '../lib/draft'
import { sendRequest } from '../lib/requests'
import { supabase, useSession } from '../lib/supabase'
import { useT } from '../lib/i18n'

const steps = ['Voyage', 'Dates', 'Options', 'Contact', 'Résumé']
const fields: (keyof BookingValues)[][] = [['choice'], ['date', 'travelers'], ['options'], ['name', 'email', 'phone'], ['accept']]

export default function Booking() {
  useTitle('Préparer mon voyage')
  const t = useT()
  const [params] = useSearchParams()
  // Arrivée depuis une fiche : le lieu est déjà choisi, on passe directement aux dates.
  const [step, setStep] = useState(() => (params.get('choix') ? 1 : 0))
  const [done, setDone] = useState<BookingValues | undefined>(() => (params.get('choix') ? undefined : loadDraft()))
  const session = useSession()
  const [sending, setSending] = useState(false)
  const [sent, setSent] = useState<{ id: string; reference: string }>()
  const [feedback, setFeedback] = useState('')
  const [failure, setFailure] = useState('')
  const top = useRef<HTMLDivElement>(null)
  const { circuits, destinations } = useCatalog()
  const choices = [...circuits.map((c) => ({ slug: c.slug, name: c.name, hint: `Circuit · ${c.program.length} jours` })), ...destinations.map((d) => ({ slug: d.slug, name: d.name, hint: d.area }))]
  const preset = choices.find((c) => c.slug === params.get('choix'))?.slug ?? ''
  const { reset, register, handleSubmit, trigger, watch, setValue, formState: { errors } } = useForm<BookingValues>({
    resolver: zodResolver(bookingSchema),
    defaultValues: { choice: preset, date: '', travelers: 2, options: [], name: '', email: '', phone: '', message: '' },
  })
  const values = watch()

  useEffect(() => {
    if (step === 1 && !values.choice) setStep(0)
  }, [step, values.choice])

  useEffect(() => {
    top.current?.scrollIntoView()
  }, [step, done])

  const next = async () => {
    if (await trigger(fields[step], { shouldFocus: true })) setStep(step + 1)
  }
  const error = (key: keyof BookingValues) => errors[key] && <p role="alert" className="mt-1.5 text-sm font-semibold text-red-700">{errors[key]?.message}</p>
  const choiceName = (slug: string) => choices.find((c) => c.slug === slug)?.name ?? ''

  if (sent) {
    return (
      <div ref={top} className="wrap max-w-xl scroll-mt-20 pt-8" role="status">
        <CheckCircle2 size={56} className="mx-auto text-leaf" />
        <h1 className="mt-3 text-center text-3xl">Demande enregistrée</h1>
        <p className="card mt-4 p-5 text-center">Référence <strong className="block text-2xl break-all">{sent.reference}</strong></p>
        <p className="mt-3 text-center text-sm text-ink/70">Aucune place n’est réservée tant que l’agence n’a pas confirmé.</p>
        <Link to={`/recu/${sent.id}`} className="btn-primary mt-4 w-full"><FileText size={18} />Voir mon reçu</Link>
        <section className="card mt-4 p-5">
          <h2 className="mb-4 text-lg">Les étapes à suivre</h2>
          <Steps status="pending" />
        </section>
      </div>
    )
  }

  if (done) {
    const summary = buildSummary(done, choiceName(done.choice), activities.filter((a) => done.options.includes(a.slug)).map((a) => a.name))
    const send = async () => {
      setSending(true)
      setFailure('')
      try {
        setSent(await sendRequest(done, activities.filter((a) => done.options.includes(a.slug)).map((a) => a.name)))
        clearDraft()
      } catch (e) {
        setFailure(e instanceof Error ? e.message : 'Envoi impossible.')
      }
      setSending(false)
    }
    const copy = async () => {
      try {
        await navigator.clipboard.writeText(summary)
        setFeedback('Demande copiée.')
      } catch {
        setFeedback('Copie impossible : sélectionnez le texte ci-dessus.')
      }
    }
    return (
      <div ref={top} className="wrap max-w-xl scroll-mt-20 pt-8">
        <h1 className="text-3xl">Votre demande est prête</h1>
        <p className="mt-3 rounded-2xl bg-sand/30 p-4 text-sm font-semibold">Elle n’est pas encore envoyée et aucune place n’est réservée. Envoyez-la à l’agence pour recevoir un devis.</p>
        <pre className="card mt-4 p-5 font-sans text-sm whitespace-pre-wrap select-all">{summary}</pre>
        <div className="mt-4 grid gap-3">
          {supabase && session && <button className="btn-primary" onClick={send} disabled={sending}>{sending ? 'Envoi…' : 'Envoyer ma demande en ligne'}</button>}
          {supabase && session === null && <Link to="/connexion" className="btn-primary">Me connecter pour envoyer en ligne</Link>}
          <p role="alert" className="text-sm font-semibold text-red-700 empty:hidden">{failure}</p>
          {WHATSAPP && <a className="btn-primary" target="_blank" rel="noreferrer" href={`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(summary)}`}><MessageCircle size={19} />Envoyer par WhatsApp</a>}
          {EMAIL && <a className="btn-dark" href={`mailto:${EMAIL}?subject=${encodeURIComponent('Demande de devis')}&body=${encodeURIComponent(summary)}`}><Mail size={19} />Envoyer par e-mail</a>}
          {!WHATSAPP && !EMAIL && <p className="text-sm">Les coordonnées de l’agence ne sont pas encore configurées. Copiez votre demande pour la transmettre.</p>}
          <button className="btn-ghost" onClick={copy}><Copy size={18} />Copier ma demande</button>
          <button className="btn text-sm underline" onClick={() => {
            reset(done)
            setStep(0)
            setDone(undefined)
          }}>Modifier</button>
        </div>
        <p role="status" className="mt-2 text-center text-sm font-semibold text-leaf">{feedback}</p>
        <section className="card mt-4 p-5">
          <h2 className="mb-4 text-lg">Les étapes à suivre</h2>
          <Steps status="draft" />
        </section>
      </div>
    )
  }

  return (
    <div ref={top} className="wrap max-w-xl scroll-mt-20 pt-6">
      <h1 className="text-3xl">{t('Préparer mon voyage')}</h1>
      <p className="mt-3 text-sm font-semibold" aria-live="polite">Étape {step + 1} sur {steps.length} · {t(steps[step])}</p>
      <div className="mt-2 flex gap-1.5" aria-hidden="true">{steps.map((s, i) => <span key={s} className={`h-1.5 flex-1 rounded-full ${i <= step ? 'bg-ink' : 'bg-ink/12'}`} />)}</div>

      <form noValidate className="mt-6" onSubmit={(e) => {
        e.preventDefault()
        if (step < steps.length - 1) void next()
        else void handleSubmit((v) => {
          saveDraft(v)
          setDone(v)
        })()
      }}>
        {step === 0 && (
          <fieldset>
            <legend className="mb-3 font-display text-2xl">Où voulez-vous aller ?</legend>
            <div className="grid gap-2.5">
              {choices.map((c) => (
                <label key={c.slug} className="flex min-h-16 cursor-pointer items-center gap-3 rounded-2xl border-2 border-transparent bg-surface px-4 py-2 has-checked:border-ink has-checked:bg-lagoon/25">
                  <input type="radio" value={c.slug} className="size-5 accent-ink" {...register('choice')} />
                  <span><strong className="block">{c.name}</strong><small className="text-ink/60">{c.hint}</small></span>
                </label>
              ))}
            </div>
            {error('choice')}
          </fieldset>
        )}

        {step === 1 && (
          <div className="grid gap-5">
            <label className="font-semibold">Date de départ souhaitée
              <input type="date" min={tomorrow()} className="field mt-2" {...register('date')} />
              {error('date')}
            </label>
            <div>
              <p className="font-semibold" id="travelers">Voyageurs</p>
              <div className="card mt-2 flex items-center justify-between p-3" role="group" aria-labelledby="travelers">
                <button type="button" className="grid size-14 place-items-center rounded-full bg-mist disabled:opacity-35" aria-label="Retirer un voyageur" disabled={values.travelers <= 1} onClick={() => setValue('travelers', values.travelers - 1)}><Minus /></button>
                <output className="font-display text-4xl">{values.travelers}</output>
                <button type="button" className="grid size-14 place-items-center rounded-full bg-mist disabled:opacity-35" aria-label="Ajouter un voyageur" disabled={values.travelers >= 20} onClick={() => setValue('travelers', values.travelers + 1)}><Plus /></button>
              </div>
            </div>
          </div>
        )}

        {step === 2 && (
          <fieldset>
            <legend className="mb-3 font-display text-2xl">Des envies en plus ? <span className="font-sans text-sm text-ink/60">(facultatif)</span></legend>
            <div className="grid gap-2.5">
              {activities.map((a) => (
                <label key={a.slug} className="flex min-h-14 cursor-pointer items-center gap-3 rounded-2xl border-2 border-transparent bg-surface px-4 has-checked:border-ink has-checked:bg-lagoon/25">
                  <input type="checkbox" value={a.slug} className="size-5 accent-ink" {...register('options')} />{a.name}
                </label>
              ))}
            </div>
          </fieldset>
        )}

        {step === 3 && (
          <div className="grid gap-4">
            <label className="font-semibold">Nom complet<input className="field mt-1.5" autoComplete="name" {...register('name')} />{error('name')}</label>
            <label className="font-semibold">E-mail<input className="field mt-1.5" type="email" inputMode="email" autoComplete="email" {...register('email')} />{error('email')}</label>
            <label className="font-semibold">Téléphone<input className="field mt-1.5" type="tel" autoComplete="tel" {...register('phone')} />{error('phone')}</label>
            <label className="font-semibold">Message (facultatif)<textarea className="field mt-1.5 py-3" rows={4} {...register('message')} /></label>
          </div>
        )}

        {step === 4 && (
          <div>
            <dl className="card divide-y divide-ink/10 px-5">
              {[['Voyage', choiceName(values.choice)], ['Départ', new Date(`${values.date}T00:00`).toLocaleDateString('fr-FR', { dateStyle: 'long' })], ['Voyageurs', values.travelers], ['Options', values.options.length || 'Aucune'], ['Contact', `${values.name} · ${values.phone}`], ['Prix', (() => {
                const d = destinations.find((x) => x.slug === values.choice)
                return d?.price ? `${ariary(d.price * values.travelers)} ${foreign(d.price * values.travelers)} (${d.priceDemo ? 'exemple' : 'indicatif'}, à confirmer)` : 'Sur devis'
              })()]].map(([k, v]) => (
                <div key={k} className="flex justify-between gap-4 py-3.5"><dt className="text-ink/60">{k}</dt><dd className="text-right font-semibold break-words">{v}</dd></div>
              ))}
            </dl>
            <label className="mt-4 flex min-h-12 items-start gap-3 text-sm">
              <input type="checkbox" className="mt-0.5 size-6 shrink-0 accent-ink" {...register('accept')} />
              <span>J’ai lu les <Link to="/conditions" target="_blank" className="font-bold underline">conditions de vente</Link> et la <Link to="/confidentialite" target="_blank" className="font-bold underline">politique de confidentialité</Link>.</span>
            </label>
            {error('accept')}
          </div>
        )}

        <div className="mt-7 flex gap-3">
          {step > 0 && <button type="button" className="btn-ghost !px-4" onClick={() => setStep(step - 1)} aria-label="Étape précédente"><ChevronLeft /></button>}
          <button type="submit" className="btn-primary flex-1">{step < steps.length - 1 ? t('Continuer') : <><Check size={19} />{t('Préparer ma demande')}</>}</button>
        </div>
      </form>
    </div>
  )
}
