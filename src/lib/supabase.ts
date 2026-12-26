import { createClient, type Session } from '@supabase/supabase-js'
import { useEffect, useState } from 'react'

const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

// Null si le projet n'est pas configuré : le site reste utilisable sans compte.
export const supabase = url && key ? createClient(url, key) : null

// Trace la déconnexion avant de fermer la session.
export async function signOut() {
  await supabase?.rpc('log_session', { event: 'logout' })
  await supabase?.auth.signOut()
}

export function useSession() {
  // undefined = vérification en cours
  const [session, setSession] = useState<Session | null | undefined>(supabase ? undefined : null)
  useEffect(() => {
    if (!supabase) return
    void supabase.auth.getSession().then(({ data }) => setSession(data.session))
    const { data } = supabase.auth.onAuthStateChange((_event, next) => setSession(next))
    return () => data.subscription.unsubscribe()
  }, [])
  return session
}

// Rôles d'équipe de l'utilisateur. Sert à l'affichage : la protection réelle est faite par les règles RLS.
export function useRoles(userId?: string) {
  const [state, setState] = useState<{ id: string; roles: string[] }>()
  useEffect(() => {
    if (!supabase || !userId) return
    void supabase
      .from('user_roles')
      .select('role')
      .eq('user_id', userId)
      .then(({ data }) => setState({ id: userId, roles: (data ?? []).map((r) => r.role as string).filter((r) => r !== 'customer') }))
  }, [userId])
  return state && state.id === userId ? state.roles : undefined
}
