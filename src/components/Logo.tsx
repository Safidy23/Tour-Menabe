// Silhouette du baobab : le masque prend la couleur du texte, donc lisible en mode clair comme sombre.
export default function Logo({ className = 'size-12' }: { className?: string }) {
  return <span aria-hidden className={`logo shrink-0 ${className}`} />
}
