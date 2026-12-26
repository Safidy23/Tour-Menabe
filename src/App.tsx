import { lazy, Suspense } from 'react'
import { Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import { CircuitDetail, Circuits, DestinationDetail, Destinations } from './pages/Catalog'
import Home from './pages/Home'
import { About, Activities, Contact, Events, Faq, Gallery, Legal, NotFound, Reviews, Stays } from './pages/Info'

// Chargées à la demande : carte (Leaflet) et formulaire (validation), pour alléger le premier affichage.
const MapPage = lazy(() => import('./pages/MapPage'))
const Booking = lazy(() => import('./pages/Booking'))
const Account = lazy(() => import('./pages/Account'))
const Login = lazy(() => import('./pages/Login'))
const Receipt = lazy(() => import('./pages/Receipt'))
const Admin = lazy(() => import('./admin/AdminApp'))

export default function App() {
  return (
    <Suspense fallback={<p className="p-10 text-center" role="status">Chargement…</p>}>
      <Routes>
        <Route path="admin/*" element={<Admin />} />
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="destinations" element={<Destinations />} />
          <Route path="destinations/:slug" element={<DestinationDetail />} />
          <Route path="circuits" element={<Circuits />} />
          <Route path="circuits/:slug" element={<CircuitDetail />} />
          <Route path="evenements" element={<Events />} />
          <Route path="activites" element={<Activities />} />
          <Route path="hebergements" element={<Stays />} />
          <Route path="galerie" element={<Gallery />} />
          <Route path="carte" element={<MapPage />} />
          <Route path="reserver" element={<Booking />} />
          <Route path="connexion" element={<Login />} />
          <Route path="recu/:id" element={<Receipt />} />
          <Route path="compte" element={<Account />} />
          <Route path="a-propos" element={<About />} />
          <Route path="contact" element={<Contact />} />
          <Route path="avis" element={<Reviews />} />
          <Route path="faq" element={<Faq />} />
          <Route path="conditions" element={<Legal page="cgv" />} />
          <Route path="confidentialite" element={<Legal page="privacy" />} />
          <Route path="annulation" element={<Legal page="cancel" />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </Suspense>
  )
}
