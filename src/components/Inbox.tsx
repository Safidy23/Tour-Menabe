import { useEffect, useState } from 'react'
import { useT } from '../lib/i18n'
import { supabase } from '../lib/supabase'

interface Message { id: string; title: string; body: string; created_at: string }

export default function Inbox({ userId }: { userId: string }) {
  const t = useT()
  const [messages, setMessages] = useState<Message[]>([])
  useEffect(() => {
    void supabase!
      .from('client_messages')
      .select('id, title, body, created_at')
      .or(`recipient_id.is.null,recipient_id.eq.${userId}`)
      .order('created_at', { ascending: false })
      .limit(20)
      .then(({ data }) => setMessages(data ?? []))
  }, [userId])
  if (!messages.length) return null
  return (
    <section>
      <h2 className="mb-3 text-2xl">{t('Messages de l’agence')}</h2>
      <ul className="grid gap-3">
        {messages.map((m) => (
          <li key={m.id} className="card p-5">
            <strong className="break-words">{m.title}</strong>
            <p className="text-xs text-ink/55">{new Date(m.created_at).toLocaleDateString('fr-FR', { dateStyle: 'long' })}</p>
            <p className="mt-2 text-sm break-words whitespace-pre-wrap">{m.body}</p>
          </li>
        ))}
      </ul>
    </section>
  )
}
