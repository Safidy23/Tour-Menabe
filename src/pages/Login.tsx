import { Navigate } from 'react-router-dom'
import { AuthForm } from '../components/AuthForm'
import { PageHead, useTitle } from '../components/ui'
import { supabase, useRoles, useSession } from '../lib/supabase'

// Page unique pour les clients et l'équipe : la destination dépend du rôle enregistré dans la base.
export default function Login() {
  useTitle('Connexion')
  const session = useSession()
  const roles = useRoles(session?.user.id)

  if (session && roles) return <Navigate to={roles.length ? '/admin' : '/compte'} replace />

  return (
    <>
      <PageHead eyebrow="Menabe Travel" title="Connexion">Clients et équipe de l’agence.</PageHead>
      <div className="wrap max-w-xl">
        {!supabase ? <p className="card p-5">Les comptes ne sont pas encore disponibles.</p> : session === null ? <AuthForm /> : <p role="status">Chargement…</p>}
      </div>
    </>
  )
}
