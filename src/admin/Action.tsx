import type { LucideIcon } from 'lucide-react'
import { Link } from 'react-router-dom'

const tones = {
  plain: 'text-ink/65 hover:bg-mist hover:text-ink',
  good: 'text-green-700 hover:bg-green-500/15',
  danger: 'text-red-600 hover:bg-red-500/15',
}

// Bouton d'action à icône seule : le libellé reste lu par les lecteurs d'écran et affiché au survol.
export default function Action({ label, icon: Icon, onClick, to, href, tone = 'plain', disabled }: { label: string; icon: LucideIcon; onClick?: () => void; to?: string; href?: string; tone?: keyof typeof tones; disabled?: boolean }) {
  const className = `grid size-10 shrink-0 place-items-center rounded-lg transition active:scale-90 disabled:pointer-events-none disabled:opacity-25 ${tones[tone]}`
  const icon = <Icon size={18} aria-hidden="true" />
  if (to && !disabled) return <Link to={to} className={className} aria-label={label} title={label}>{icon}</Link>
  if (href && !disabled) return <a href={href} className={className} aria-label={label} title={label}>{icon}</a>
  return <button type="button" onClick={onClick} disabled={disabled} className={className} aria-label={label} title={label}>{icon}</button>
}

export const Actions = ({ children }: { children: React.ReactNode }) => <div className="flex flex-wrap items-center gap-0.5">{children}</div>

export const tel = (phone: string) => (phone ? `tel:${phone.replace(/[^\d+]/g, '')}` : undefined)
export const mail = (email: string, subject = '') => (email ? `mailto:${email}${subject ? `?subject=${encodeURIComponent(subject)}` : ''}` : undefined)
