// Contenu de démonstration. Il sera remplacé par les tables Supabase gérées depuis l'administration.
// Coordonnées indicatives : à vérifier avant publication (cahier des charges §15).

export const img = (name: string, width: 640 | 1440 = 1440) => (name.startsWith('https://') ? name : `/images/${name}-${width}.webp`)

export type Category = 'Paysage' | 'Faune' | 'Littoral' | 'Fleuve' | 'Hors Menabe'

export interface Destination {
  slug: string
  name: string
  category: Category
  area: string
  short: string
  long: string
  images: string[]
  illustrative?: boolean
  coords: [number, number] | null
  /** Ariary par personne ; absent = sur devis */
  price?: number | null
  priceDemo?: boolean
  activities: string[]
  duration: string
  tips: string[]
  outside?: boolean
}

export const destinations: Destination[] = [
  {
    slug: 'allee-des-baobabs',
    price: 60000,
    priceDemo: true,
    name: 'Allée des Baobabs',
    category: 'Paysage',
    area: 'Près de Morondava',
    short: 'La piste de terre bordée de géants, au plus beau quand le jour baisse.',
    long: 'Au nord-est de Morondava, des baobabs de Grandidier encadrent une piste de latérite empruntée chaque jour par les charrettes à zébus. Le site est protégé en tant que monument naturel.',
    images: ['allee', 'allee-2', 'allee-3'],
    coords: [-20.2508, 44.4183],
    activities: ['coucher-de-soleil', 'photo'],
    duration: 'Demi-journée',
    tips: ['Prévoir d’arriver avant le coucher du soleil.', 'Rester sur la piste pour préserver les racines.'],
  },
  {
    slug: 'kirindy',
    price: 150000,
    priceDemo: true,
    name: 'Forêt de Kirindy',
    category: 'Faune',
    area: 'Au nord de Morondava',
    short: 'Forêt sèche, lémuriens et, avec de la chance, le fossa.',
    long: 'Kirindy est l’une des forêts sèches de l’ouest malgache les plus connues pour l’observation de la faune : sifakas de Verreaux, lémuriens nocturnes et fossa. Les observations dépendent de la saison et ne sont jamais garanties.',
    images: ['sifaka', 'fossa', 'lemur'],
    coords: [-20.07, 44.67],
    activities: ['observation', 'marche-nocturne', 'photo'],
    duration: '1 à 2 jours',
    tips: ['Chaussures fermées et lampe frontale.', 'La visite se fait avec un guide.'],
  },
  {
    slug: 'morondava',
    price: 80000,
    priceDemo: true,
    name: 'Morondava',
    category: 'Littoral',
    area: 'Chef-lieu du Menabe',
    short: 'Porte d’entrée du Menabe, entre plage, pirogues et mangrove.',
    long: 'La ville est le point de départ naturel des excursions de la région. Au bord du canal du Mozambique, les pirogues à balancier et les chenaux de mangrove rythment la journée.',
    images: ['village', 'mangrove', 'pirogue', 'betania'],
    coords: [-20.2889, 44.3167],
    activities: ['pirogue', 'village', 'coucher-de-soleil'],
    duration: '1 à 2 jours',
    tips: ['Protection solaire indispensable.', 'Demander l’accord avant de photographier les habitants.'],
  },
  {
    slug: 'belo-sur-mer',
    price: 250000,
    priceDemo: true,
    name: 'Belo-sur-Mer',
    category: 'Littoral',
    area: 'Au sud de Morondava',
    short: 'Village côtier réputé pour ses chantiers de boutres en bois.',
    long: 'Au sud de Morondava, Belo-sur-Mer est connu pour la construction artisanale de boutres. L’accès dépend fortement de la saison et de l’état des pistes ou de la mer.',
    images: ['betania'],
    illustrative: true,
    coords: [-20.73, 44.0],
    activities: ['village', 'pirogue'],
    duration: '2 jours et plus',
    tips: ['Vérifier l’accessibilité pendant la saison des pluies.'],
  },
  {
    slug: 'tsiribihina',
    price: 400000,
    priceDemo: true,
    name: 'Fleuve Tsiribihina',
    category: 'Fleuve',
    area: 'Nord du Menabe',
    short: 'Descente au fil de l’eau, bivouacs et villages riverains.',
    long: 'La descente de la Tsiribihina est un voyage lent, en pirogue ou en bateau, à travers les paysages de l’ouest. La navigabilité varie selon la saison.',
    images: ['pirogue'],
    illustrative: true,
    coords: [-19.7, 44.55],
    activities: ['pirogue', 'village'],
    duration: '2 à 4 jours',
    tips: ['Prévoir de l’eau, un sac étanche et une moustiquaire.'],
  },
  {
    slug: 'tsingy-de-bemaraha',
    price: 600000,
    priceDemo: true,
    name: 'Tsingy de Bemaraha',
    category: 'Hors Menabe',
    area: 'Région Melaky',
    short: 'Excursion hors Menabe : une cathédrale d’aiguilles calcaires.',
    long: 'Les Tsingy de Bemaraha se trouvent dans la région Melaky, et non dans le Menabe. Ce site inscrit au patrimoine mondial se parcourt avec un guide, sur des circuits parfois équipés de passerelles.',
    images: ['tsingy'],
    coords: [-19.14, 44.81],
    activities: ['randonnee', 'photo'],
    duration: '2 à 3 jours',
    tips: ['Bonne condition physique conseillée.', 'Accès saisonnier : à confirmer avant de partir.'],
    outside: true,
  },
]

export const activities = [
  { slug: 'coucher-de-soleil', name: 'Coucher de soleil', text: 'Les grandes lumières de fin de journée sur les baobabs ou la côte.' },
  { slug: 'observation', name: 'Observation de la faune', text: 'Lémuriens, oiseaux et reptiles de la forêt sèche, avec un guide.' },
  { slug: 'marche-nocturne', name: 'Marche nocturne', text: 'À la lampe, à la recherche des espèces actives la nuit.' },
  { slug: 'pirogue', name: 'Sortie en pirogue', text: 'Mangrove, fleuve ou bord de mer, au rythme des pagaies.' },
  { slug: 'village', name: 'Rencontre villageoise', text: 'Savoir-faire et vie quotidienne, avec respect et sans mise en scène.' },
  { slug: 'randonnee', name: 'Randonnée', text: 'Itinéraires à pied adaptés au terrain et à la saison.' },
  { slug: 'photo', name: 'Balade photo', text: 'Horaires et points de vue choisis pour la lumière.' },
]

export interface Circuit {
  slug: string
  name: string
  summary: string
  image: string
  stops: string[]
  program: { title: string; text: string }[]
}

export const circuits: Circuit[] = [
  {
    slug: 'baobabs-et-lagune',
    name: 'Baobabs & mangrove',
    summary: 'L’essentiel de Morondava, sans courir.',
    image: 'allee-2',
    stops: ['morondava', 'allee-des-baobabs'],
    program: [
      { title: 'Arrivée à Morondava', text: 'Installation et sortie en pirogue dans la mangrove.' },
      { title: 'L’Allée des Baobabs', text: 'Matinée libre, puis coucher de soleil sur l’allée.' },
    ],
  },
  {
    slug: 'foret-vivante',
    name: 'La forêt vivante',
    summary: 'Baobabs et faune de Kirindy, de jour comme de nuit.',
    image: 'sifaka',
    stops: ['morondava', 'allee-des-baobabs', 'kirindy'],
    program: [
      { title: 'Morondava', text: 'Accueil et découverte du bord de mer.' },
      { title: 'Vers Kirindy', text: 'Halte à l’allée, puis marche nocturne en forêt.' },
      { title: 'Matin en forêt', text: 'Observation de la faune et retour au coucher du soleil.' },
    ],
  },
  {
    slug: 'fleuve-et-tsingy',
    name: 'Fleuve & Tsingy',
    summary: 'La grande aventure de l’ouest, avec une excursion en région Melaky.',
    image: 'tsingy',
    stops: ['tsiribihina', 'tsingy-de-bemaraha', 'allee-des-baobabs'],
    program: [
      { title: 'Embarquement', text: 'Départ sur la Tsiribihina et premier bivouac.' },
      { title: 'Au fil du fleuve', text: 'Navigation et villages riverains.' },
      { title: 'Route des Tsingy', text: 'Sortie du Menabe vers la région Melaky.' },
      { title: 'Tsingy de Bemaraha', text: 'Journée de randonnée accompagnée.' },
      { title: 'Retour par les baobabs', text: 'Arrivée à Morondava en fin de journée.' },
    ],
  },
]

export const destinationBySlug = (slug?: string) => destinations.find((d) => d.slug === slug)
export const circuitBySlug = (slug?: string) => circuits.find((c) => c.slug === slug)

// Crédits obligatoires (licences Creative Commons) : Wikimedia Commons.
export const credits: Record<string, { author: string; license: string; file: string; caption: string }> = {
  allee: { author: 'Cactus0625', license: 'CC BY-SA 4.0', file: 'Allée des baobabs Morondava Madagascar.jpg', caption: 'Allée des Baobabs' },
  'allee-2': { author: 'Frank Vassen', license: 'CC BY 2.0', file: 'Allée des Baobabs near Morondava, Madagascar 2.jpg', caption: 'Charrette à zébus sur l’allée' },
  'allee-3': { author: 'Cactus0625', license: 'CC BY-SA 4.0', file: 'Allée des baobabs, Monument Naturel , Madagascar.jpg', caption: 'Accueil du monument naturel' },
  sifaka: { author: 'Hiroki Ogawa', license: 'CC BY 3.0', file: "Verreaux's Sifaka Kirindy Forest Madagascar - panoramio.jpg", caption: 'Sifaka de Verreaux, Kirindy' },
  fossa: { author: 'Rod Waddington', license: 'CC BY-SA 2.0', file: 'Fossa, Kirindy Forest, Madagascar (23715903529).jpg', caption: 'Fossa, Kirindy' },
  lemur: { author: 'Frank Vassen', license: 'CC BY 2.0', file: 'Red-tailed Sportive Lemur, Kirindy, Madagascar.jpg', caption: 'Lépilémur, Kirindy' },
  village: { author: 'Rudolphfurtado', license: 'CC BY 4.0', file: "Pirogue's anchored off Morondava fishing village.jpg", caption: 'Village de pêcheurs, Morondava' },
  mangrove: { author: 'Rudolphfurtado', license: 'CC BY 4.0', file: 'Pirogue ride along the Mangrove forests channel in Morondava in Madagascar.jpg', caption: 'Chenal de mangrove' },
  pirogue: { author: 'Rudolphfurtado', license: 'CC BY 4.0', file: 'Pirogue sailing alon Morondava coast.jpg', caption: 'Voile au large de Morondava' },
  betania: { author: 'Valimbavaka Rahary', license: 'CC BY-SA 4.0', file: 'Bateau en bois ou pirogue de Betania, Morondava, Madagasikara.jpg', caption: 'Bateau en construction, Betania' },
  tsingy: { author: 'Cactus0625', license: 'CC BY-SA 4.0', file: 'Relief karstique, Tsingy de Bemaraha, Madagascar.jpg', caption: 'Tsingy de Bemaraha (Melaky)' },
}

export const ariary = (n: number) => `${n.toLocaleString('fr-FR')} Ar`

// Équivalents indicatifs pour les visiteurs étrangers. Le prix de référence reste l'ariary.
// Taux relevés sur open.er-api.com : à actualiser de temps en temps.
export const RATES = { date: '26 décembre 2026', eur: 4940, usd: 4617 }
export const foreign = (n: number) => `≈ ${Math.round(n / RATES.eur).toLocaleString('fr-FR')} € · ${Math.round(n / RATES.usd).toLocaleString('fr-FR')} $`

export interface Event {
  id: string
  title: string
  description: string
  place: string
  starts: string
  ends?: string | null
  image: string
  demo?: boolean
}

export const demoEvents: Event[] = [
  { id: 'demo-1', title: 'Sortie photo aux baobabs', description: 'Une soirée pour saisir la lumière sur l’allée.', place: 'Allée des Baobabs', starts: '2027-05-15', image: 'allee-2', demo: true },
  { id: 'demo-2', title: 'Journée au fil de la mangrove', description: 'Pirogue et rencontre au village.', place: 'Morondava', starts: '2027-06-12', image: 'mangrove', demo: true },
]
