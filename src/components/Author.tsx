import { ExternalLink, Facebook, Linkedin, Mail, MessageCircle, type LucideIcon } from 'lucide-react'

// Coordonnées publiques du développeur du site (affichées en pied de page à sa demande).
const PORTFOLIO = 'https://randriamahafaly-safidy-thierry.vercel.app'
const NAME = 'Safidy Thierry Randriamahafaly'
const contacts: [LucideIcon, string, string, string][] = [
  [Facebook, 'Facebook', NAME, 'https://www.facebook.com/profile.php?id=100070846701466'],
  [Mail, 'E-mail', 'safilaureat@gmail.com', 'mailto:safilaureat@gmail.com'],
  [MessageCircle, 'WhatsApp', '+261 38 77 800 79', 'https://wa.me/261387780079'],
  [Linkedin, 'LinkedIn', NAME, 'https://www.linkedin.com/in/safilaureat'],
]

export default function Author() {
  return (
    <div className="border-t border-white/10">
      <div className="wrap flex flex-col items-center gap-4 py-7 text-center md:flex-row md:justify-between md:text-left">
        <div>
          <p className="text-xs font-bold tracking-[.18em] text-sand uppercase">Conçu et développé par</p>
          <a href={PORTFOLIO} target="_blank" rel="noopener noreferrer" className="flex min-h-11 items-center justify-center gap-2 font-semibold hover:text-lagoon md:justify-start">
            {NAME}<ExternalLink size={16} aria-hidden />
          </a>
        </div>
        <ul className="flex gap-3">
          {contacts.map(([ContactIcon, label, value, href]) => (
            <li key={label}>
              <a href={href} target={href.startsWith('mailto:') ? undefined : '_blank'} rel="noopener noreferrer" aria-label={`${label} : ${value}`} title={`${label} : ${value}`} className="grid size-12 place-items-center rounded-full border border-white/20 text-white/85 hover:border-lagoon hover:text-lagoon">
                <ContactIcon size={21} aria-hidden />
              </a>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
