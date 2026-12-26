import { ChevronDown, Mail, MessageCircle, X } from 'lucide-react'
import { useRef, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { EventCard, PageHead, Photo, useTitle } from '../components/ui'
import { EMAIL, WHATSAPP } from '../config'
import { activities, credits } from '../data/content'
import { upcoming, useCatalog } from '../lib/catalog'

const Body = ({ children }: { children: ReactNode }) => <div className="wrap max-w-3xl space-y-4">{children}</div>

export function Activities() {
  useTitle('Activités')
  const { destinations } = useCatalog()
  return (
    <>
      <PageHead eyebrow="Sur place" title="Activités">Selon la saison et les lieux. Les tarifs figurent dans votre devis.</PageHead>
      <div className="wrap grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {activities.map((a) => (
          <section key={a.slug} className="card p-5">
            <h2 className="text-2xl">{a.name}</h2>
            <p className="mt-2 text-sm text-ink/70">{a.text}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {destinations.filter((d) => d.activities.includes(a.slug)).map((d) => <Link key={d.slug} to={`/destinations/${d.slug}`} className="chip border-ink/15">{d.name}</Link>)}
            </div>
          </section>
        ))}
      </div>
    </>
  )
}

export function Events() {
  useTitle('Événements')
  const { events } = useCatalog()
  const next = upcoming(events)
  return (
    <>
      <PageHead eyebrow="Agenda" title="Événements">Les rendez-vous à venir dans le Menabe.</PageHead>
      <div className="wrap grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {next.map((e) => <EventCard key={e.id} e={e} />)}
        {!next.length && <p className="card p-6">Aucun événement annoncé pour le moment.</p>}
      </div>
    </>
  )
}

export function Stays() {
  useTitle('Hébergements')
  return (
    <>
      <PageHead eyebrow="Dormir" title="Hébergements">Hôtels, lodges et campements selon votre style de voyage.</PageHead>
      <Body>
        <p className="card p-6">La liste des établissements partenaires sera publiée après confirmation par l’agence. Indiquez vos préférences dans votre demande de devis.</p>
        <Link to="/reserver" className="btn-primary">Demander un devis</Link>
      </Body>
    </>
  )
}

export function Gallery() {
  useTitle('Galerie')
  const dialog = useRef<HTMLDialogElement>(null)
  const [open, setOpen] = useState<string>()
  const show = (name: string) => {
    setOpen(name)
    dialog.current?.showModal()
  }
  const c = open ? credits[open] : undefined
  return (
    <>
      <PageHead eyebrow="Le Menabe en images" title="Galerie">Touchez une photo pour l’agrandir. Les vidéos seront ajoutées par l’agence.</PageHead>
      <div className="wrap columns-2 gap-3 md:columns-3">
        {Object.entries(credits).map(([name, info]) => (
          <button key={name} onClick={() => show(name)} className="mb-3 block w-full overflow-hidden rounded-2xl active:scale-[.98]" aria-label={`Agrandir : ${info.caption}`}>
            <Photo name={name} alt={info.caption} className="w-full" sizes="(max-width: 768px) 46vw, 360px" />
          </button>
        ))}
      </div>
      <dialog ref={dialog} onClose={() => setOpen(undefined)} className="m-auto w-[min(96vw,64rem)] max-w-none rounded-3xl bg-deep p-3 text-white backdrop:bg-black/85">
        <button onClick={() => dialog.current?.close()} className="mb-2 ml-auto grid size-12 place-items-center rounded-full bg-white/15" aria-label="Fermer"><X /></button>
        {open && c && (
          <figure>
            <Photo name={open} alt={c.caption} className="max-h-[70dvh] w-full !object-contain" sizes="96vw" />
            <figcaption className="p-2 text-sm">
              {c.caption}
              <a className="mt-1 block text-xs text-white/70 underline" target="_blank" rel="noreferrer" href={`https://commons.wikimedia.org/wiki/File:${encodeURIComponent(c.file)}`}>Photo : {c.author}, {c.license}, via Wikimedia Commons (redimensionnée)</a>
            </figcaption>
          </figure>
        )}
      </dialog>
    </>
  )
}

export function About() {
  useTitle('À propos')
  return (
    <>
      <PageHead eyebrow="L’agence" title="À propos" />
      <Body>
        <p className="text-lg">Menabe Travel veut faire découvrir l’ouest de Madagascar en prenant le temps : écouter les habitants, préserver les lieux et annoncer clairement ce qui est possible selon la saison.</p>
        <p className="card p-6 text-sm">Histoire de l’agence, équipe, agréments et adresse : à renseigner avant publication.</p>
      </Body>
    </>
  )
}

export function Contact() {
  useTitle('Contact')
  return (
    <>
      <PageHead eyebrow="Parlons-en" title="Contact">Racontez-nous le voyage que vous imaginez.</PageHead>
      <Body>
        {WHATSAPP && <a className="btn-primary w-full" href={`https://wa.me/${WHATSAPP}`} target="_blank" rel="noreferrer"><MessageCircle size={19} />WhatsApp</a>}
        {EMAIL && <a className="btn-dark w-full" href={`mailto:${EMAIL}`}><Mail size={19} />{EMAIL}</a>}
        {!WHATSAPP && !EMAIL && <p className="card p-6">Les coordonnées officielles de l’agence seront affichées ici prochainement.</p>}
        <Link to="/reserver" className="btn-ghost w-full">Préparer une demande de devis</Link>
      </Body>
    </>
  )
}

export function Reviews() {
  useTitle('Avis')
  return (
    <>
      <PageHead eyebrow="Après le voyage" title="Avis et témoignages" />
      <Body><p className="card p-6">Aucun avis publié pour le moment. Seuls les avis de voyageurs ayant réellement voyagé avec l’agence seront affichés.</p></Body>
    </>
  )
}

const faq = [
  ['Comment réserver ?', 'Préparez votre demande en ligne puis envoyez-la à l’agence. La réservation n’est confirmée qu’après accord de l’agence sur le devis et les disponibilités.'],
  ['Puis-je payer sur le site ?', 'Pas encore. Aucun paiement n’est demandé sur ce site pour le moment.'],
  ['Les Tsingy de Bemaraha sont-ils dans le Menabe ?', 'Non. Ils se trouvent dans la région Melaky et sont proposés en excursion hors Menabe.'],
  ['Quand partir ?', 'La saison sèche, approximativement d’avril à novembre, facilite généralement les pistes. L’agence confirme l’accessibilité pour vos dates.'],
  ['Les observations d’animaux sont-elles garanties ?', 'Non, la faune est sauvage et son observation dépend de la saison et de l’heure.'],
]

export function Faq() {
  useTitle('FAQ')
  return (
    <>
      <PageHead eyebrow="Questions fréquentes" title="FAQ" />
      <Body>
        {faq.map(([q, a]) => (
          <details key={q} className="card group px-5">
            <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-3 font-semibold">{q}<ChevronDown className="shrink-0 transition group-open:rotate-180" size={19} /></summary>
            <p className="pb-5 text-ink/75">{a}</p>
          </details>
        ))}
      </Body>
    </>
  )
}

const privacy = [
  ['Responsable du traitement', 'Le site Menabe Travel est édité par Safidy Thierry Randriamahafaly. Pour toute question sur vos données : safilaureat@gmail.com ou WhatsApp +261 38 77 800 79.'],
  ['Données collectées', 'Compte : adresse e-mail, mot de passe (conservé sous forme chiffrée, illisible pour nous), nom et téléphone si vous les renseignez. Demande de réservation : nom, téléphone, lieu ou circuit choisi, date, nombre de voyageurs, message et suivi de la demande. Nouvelles : adresse e-mail. Sécurité : historique des connexions et des actions effectuées dans les comptes.'],
  ['Pourquoi nous les utilisons', 'Créer et protéger votre compte, étudier et suivre vos demandes, vous recontacter à leur sujet, envoyer les nouvelles aux personnes abonnées et détecter les usages abusifs. Vos données ne sont ni vendues ni utilisées pour de la publicité. Aucun paiement n’est effectué sur le site.'],
  ['Qui peut y accéder', 'Vous, pour votre compte et vos demandes, et les membres de l’équipe habilités. Nos prestataires techniques les traitent pour faire fonctionner le site : Supabase (base de données et comptes, Union européenne) et Vercel (hébergement du site, qui enregistre des données techniques comme l’adresse IP). La carte charge ses images depuis OpenStreetMap et les polices de caractères viennent de Google Fonts : ces services reçoivent aussi votre adresse IP.'],
  ['Stockage sur votre appareil', 'Le site garde sur votre appareil votre session de connexion, le brouillon de votre demande, vos favoris, la langue, le mode clair ou sombre et votre abonnement. Il n’utilise pas de cookie publicitaire ni d’outil de mesure d’audience. Effacer les données du navigateur supprime ces informations.'],
  ['Durée de conservation', 'Compte : jusqu’à votre demande de suppression. Demandes de réservation : 3 ans au plus après le dernier échange. Abonnement aux nouvelles : jusqu’à votre désinscription. Historique de sécurité : 12 mois au plus.'],
  ['Vos droits', 'Conformément à la loi malgache n° 2014-038 sur la protection des données à caractère personnel, vous pouvez demander à consulter, corriger ou supprimer vos données, vous opposer à leur utilisation ou vous désabonner. Écrivez-nous à l’adresse ci-dessus : nous répondons sous 30 jours.'],
  ['Sécurité', 'Les échanges avec le site sont chiffrés (HTTPS) et des règles d’accès dans la base limitent ce que chaque compte peut voir. Aucun système n’étant infaillible, choisissez un mot de passe long que vous n’utilisez nulle part ailleurs.'],
]

export function Privacy() {
  useTitle('Politique de confidentialité')
  return (
    <>
      <PageHead eyebrow="Informations légales" title="Politique de confidentialité">Dernière mise à jour : 26 décembre 2026.</PageHead>
      <Body>
        {privacy.map(([title, text]) => <section key={title} className="card p-5"><h2 className="text-xl">{title}</h2><p className="mt-2 text-ink/75">{text}</p></section>)}
      </Body>
    </>
  )
}

const legal = {
  cgv: ['Conditions générales de vente', ['Identité et agrément de l’agence', 'Prix, devise et acompte', 'Moyens de paiement', 'Responsabilités et assurances']],
  cancel: ['Conditions d’annulation', ['Délais d’annulation', 'Frais et remboursements', 'Annulation par l’agence', 'Cas de force majeure']],
} as const

export function Legal({ page }: { page: keyof typeof legal }) {
  const [title, sections] = legal[page]
  useTitle(title)
  return (
    <>
      <PageHead eyebrow="Informations légales" title={title} />
      <Body>
        <p className="rounded-2xl bg-sand/30 p-4 text-sm font-semibold">Document en préparation : le texte définitif doit être fourni et validé par l’agence avant la mise en ligne commerciale.</p>
        {sections.map((s) => <section key={s} className="card p-5"><h2 className="text-xl">{s}</h2><p className="mt-1 text-sm text-ink/55">À compléter.</p></section>)}
      </Body>
    </>
  )
}

export function NotFound() {
  return (
    <div className="wrap py-24 text-center">
      <h1 className="text-4xl">Page introuvable</h1>
      <p className="mt-3 text-ink/70">Cette piste ne mène nulle part.</p>
      <Link to="/" className="btn-primary mt-6">Retour à l’accueil</Link>
    </div>
  )
}
