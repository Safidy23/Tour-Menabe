import { usePrefs, type Lang } from './prefs'

// Le français est la langue de référence : un texte sans traduction reste en français.
// Traductions à faire relire par une personne de langue maternelle.
const words: Record<string, [en: string, mg: string]> = {
  Accueil: ['Home', 'Fandraisana'], Explorer: ['Explore', 'Hijery'], Réserver: ['Book', 'Hamandrika'], Carte: ['Map', 'Sarintany'],
  Destinations: ['Destinations', 'Toerana'], Circuits: ['Tours', 'Dia'], Activités: ['Activities', 'Hetsika'], Galerie: ['Gallery', 'Sary'],
  Contact: ['Contact', 'Fifandraisana'], Hébergements: ['Stays', 'Toeram-pandraisana'], 'À propos': ['About', 'Momba anay'], Avis: ['Reviews', 'Hevitra'], FAQ: ['FAQ', 'Fanontaniana'],
  'Conditions de vente': ['Terms of sale', 'Fepetra'], Annulation: ['Cancellation', 'Fanafoanana'], Confidentialité: ['Privacy', 'Tsiambaratelo'], 'Mon compte': ['My account', 'Ny kaontiko'],
  Menu: ['Menu', 'Menio'], 'L’agence': ['The agency', 'Ny orinasa'], 'Préparer mon voyage': ['Plan my trip', 'Handamina ny diako'],
  'OUEST DE MADAGASCAR': ['WESTERN MADAGASCAR', 'ANDREFAN’I MADAGASIKARA'], 'Là où les baobabs': ['Where the baobabs', 'Izay ahitana reniala'], 'touchent le ciel': ['touch the sky', 'mikasika ny lanitra'],
  'Découvrez le Menabe entre forêt sèche, mangroves et couchers de soleil.': ['Discover Menabe: dry forest, mangroves and sunsets.', 'Jereo i Menabe: ala maina, honko ary filentehan’ny masoandro.'],
  'Où voulez-vous aller ?': ['Where do you want to go?', 'Aiza no tianao haleha?'], 'Lieux à ne pas manquer': ['Places not to miss', 'Toerana tsy tokony hadino'], 'Circuits recommandés': ['Recommended tours', 'Dia atolotra'],
  'Voyager avec nous': ['Travel with us', 'Mandehana miaraka aminay'], 'En images': ['In pictures', 'Amin’ny sary'], Témoignages: ['Testimonials', 'Fijoroana vavolombelona'], 'Tout voir': ['See all', 'Jereo daholo'], 'Prêt à partir ?': ['Ready to go?', 'Vonona handeha?'],
  Baobabs: ['Baobabs', 'Reniala'], Faune: ['Wildlife', 'Biby'], Littoral: ['Coast', 'Morontsiraka'], Photos: ['Photos', 'Sary'],
  'Rechercher un lieu': ['Search a place', 'Hitady toerana'], Tous: ['All', 'Rehetra'], 'Sur devis': ['Price on request', 'Vidiny araka ny fangatahana'], 'Demander un devis': ['Request a quote', 'Hangataka vidiny'],
  'Aucun paiement à cette étape': ['No payment at this stage', 'Tsy misy fandoavam-bola izao'], Continuer: ['Continue', 'Tohizo'], Voyage: ['Trip', 'Dia'], Dates: ['Dates', 'Daty'], Options: ['Options', 'Safidy'], Résumé: ['Summary', 'Famintinana'],
  'Date de départ souhaitée': ['Preferred departure date', 'Daty tianao hiaingana'], Voyageurs: ['Travellers', 'Mpandeha'], 'Nom complet': ['Full name', 'Anarana feno'], 'E-mail': ['Email', 'Mailaka'], Téléphone: ['Phone', 'Finday'],
  'Préparer ma demande': ['Prepare my request', 'Hanomana ny fangatahako'], Connexion: ['Sign in', 'Hiditra'], 'Se connecter': ['Sign in', 'Hiditra'], 'Créer un compte': ['Create an account', 'Hamorona kaonty'], 'Mot de passe': ['Password', 'Teny miafina'], 'Se déconnecter': ['Sign out', 'Hivoaka'],
  'Mes demandes': ['My requests', 'Ny fangatahako'], 'Messages de l’agence': ['Messages from the agency', 'Hafatra avy amin’ny orinasa'],
  'Recevoir nos nouvelles': ['Get our news', 'Raiso ny vaovaonay'], 'S’abonner': ['Subscribe', 'Hisoratra anarana'],
  Agence: ['Agency', 'Orinasa'], Lieux: ['Places', 'Toerana'], Favoris: ['Favourites', 'Tiana'], 'Haut de page': ['Back to top', 'Hiakatra'],
  Événements: ['Events', 'Hetsika manokana'], Agenda: ['Events', 'Fandaharana'], 'Événements à venir': ['Upcoming events', 'Hetsika ho avy'],
  // Administration
  'Tableau de bord': ['Dashboard', 'Tabilao'], Réservations: ['Bookings', 'Famandrihana'], Clients: ['Clients', 'Mpanjifa'], Abonnés: ['Subscribers', 'Mpanaraka'], Messages: ['Messages', 'Hafatra'],
  'Journal d’activité': ['Activity log', 'Diarin’ny hetsika'], Profil: ['Profile', 'Mombamomba'], Paramètres: ['Settings', 'Fikirana'], Notifications: ['Notifications', 'Fampandrenesana'],
  'Suivi & contrôle': ['Monitoring', 'Fanaraha-maso'], 'Mon espace': ['My space', 'Toerako'], 'Bientôt disponible': ['Coming soon', 'Ho avy'], Rechercher: ['Search', 'Hikaroka'], Exporter: ['Export', 'Alaina'], Ajouter: ['Add', 'Hampiditra'], Enregistrer: ['Save', 'Tehirizo'],
  Apparence: ['Appearance', 'Endrika'], Maintenance: ['Maintenance', 'Fikojakojana'], Langue: ['Language', 'Fiteny'], Clair: ['Light', 'Mazava'], Sombre: ['Dark', 'Maizina'], Système: ['System', 'Araka ny fitaovana'],
}

export const translate = (lang: Lang, text: string) => (lang === 'fr' ? text : (words[text]?.[lang === 'en' ? 0 : 1] ?? text))

export function useT() {
  const { lang } = usePrefs()
  return (text: string) => translate(lang, text)
}
