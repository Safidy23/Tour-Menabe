import { ArrowUp } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useT } from '../lib/i18n'

// Bouton « retour en haut » : l'anneau indique la part de la page déjà parcourue.
export default function BackToTop() {
  const t = useT()
  const [progress, setProgress] = useState<number | null>(null)

  useEffect(() => {
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight
      setProgress(window.scrollY > 200 && max > 0 ? Math.min(100, Math.round((window.scrollY / max) * 100)) : null)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])

  if (progress === null) return null
  return (
    <button onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} className="fixed right-4 bottom-28 z-30 grid size-16 place-items-center rounded-full bg-surface text-ink shadow-[0_6px_24px_rgb(0_0_0/0.18)] transition active:scale-95 lg:bottom-6" aria-label={`${t('Haut de page')} (${progress} %)`}>
      <svg viewBox="0 0 64 64" aria-hidden className="absolute inset-0 size-full -rotate-90" fill="none" strokeWidth="3.5">
        <circle cx="32" cy="32" r="28" className="stroke-ink/10" />
        <circle cx="32" cy="32" r="28" pathLength="100" strokeDasharray={`${progress} 100`} strokeLinecap="round" className="stroke-sand" />
      </svg>
      <span className="flex flex-col items-center leading-none">
        <ArrowUp size={20} aria-hidden />
        <span className="mt-0.5 text-[11px] font-bold tabular-nums">{progress}%</span>
      </span>
    </button>
  )
}
