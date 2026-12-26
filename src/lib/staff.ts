import { useEffect, useState } from 'react'

// Utilisé seulement en maintenance : charge la bibliothèque Supabase à la demande.
export function useStaff(needed: boolean) {
  const [staff, setStaff] = useState(false)
  useEffect(() => {
    if (!needed) return
    let stop: (() => void) | undefined
    let active = true
    void import('./supabase').then(({ supabase }) => {
      if (!supabase || !active) return
      const check = async (userId?: string) => {
        const { data } = userId ? await supabase.from('user_roles').select('role').eq('user_id', userId) : { data: [] }
        if (active) setStaff((data ?? []).some((r) => r.role !== 'customer'))
      }
      const listener = supabase.auth.onAuthStateChange((_e, session) => setTimeout(() => void check(session?.user.id)))
      stop = () => listener.data.subscription.unsubscribe()
    })
    return () => {
      active = false
      stop?.()
    }
  }, [needed])
  return staff
}
