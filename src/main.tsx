import { MotionConfig } from 'framer-motion'
import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App'
import { loadCatalog } from './lib/catalog'
import { loadSettings } from './lib/prefs'
import './styles.css'

void loadCatalog()
void loadSettings()

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <MotionConfig reducedMotion="user">
      {/* Mises à jour synchrones : sinon le curseur saute dans le champ de recherche lié à l’URL. */}
      <BrowserRouter useTransitions={false}>
        <App />
      </BrowserRouter>
    </MotionConfig>
  </React.StrictMode>,
)

if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => void navigator.serviceWorker.register('/sw.js'))
}
