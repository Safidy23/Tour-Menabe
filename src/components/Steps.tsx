import { Check, X } from 'lucide-react'

const steps = [
  ['Demande envoyée', 'Elle est enregistrée avec sa référence.'],
  ['Vérification par l’agence', 'Disponibilités et prix sont contrôlés. L’agence vous contacte.'],
  ['Paiement', 'Uniquement selon les instructions officielles de l’agence. Rien ne se paie sur ce site.'],
  ['Réservation confirmée', 'L’agence confirme par écrit. Présentez votre référence.'],
  ['Voyage', 'Préparez vos affaires et respectez l’heure du rendez-vous.'],
]
// Nombre d'étapes terminées selon le statut.
const done: Record<string, number> = { draft: 0, pending: 1, awaiting_payment: 2, confirmed: 4, completed: 5 }

export default function Steps({ status }: { status: string }) {
  if (status === 'cancelled') return <p className="flex items-center gap-2 rounded-2xl bg-red-50 p-4 font-semibold text-red-700"><X size={20} />Cette demande est annulée.</p>
  const count = done[status] ?? 1
  return (
    <ol>
      {steps.map(([title, text], i) => (
        <li key={title} aria-current={i === count ? 'step' : undefined} className="relative flex gap-3 pb-4 last:pb-0">
          {i < steps.length - 1 && <span className={`absolute top-8 bottom-0 left-4 w-px ${i < count ? 'bg-ink' : 'bg-ink/15'}`} />}
          <span className={`grid size-8 shrink-0 place-items-center rounded-full text-sm font-bold ${i < count ? 'bg-ink text-surface' : i === count ? 'border-2 border-ink' : 'border border-ink/20 text-ink/50'}`}>
            {i < count ? <Check size={16} /> : i + 1}
          </span>
          <div className="pt-1">
            <p className="text-sm font-bold">{title}</p>
            <p className="text-sm text-ink/60">{text}</p>
          </div>
        </li>
      ))}
    </ol>
  )
}
