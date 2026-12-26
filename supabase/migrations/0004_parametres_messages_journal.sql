-- Paramètres du site, abonnés, messages aux clients et journal d'activité. Ne supprime aucune donnée.
begin;

create table public.site_settings (
  key text primary key check (key in ('theme', 'maintenance')),
  value jsonb not null,
  updated_at timestamptz not null default now()
);

create table public.subscribers (
  id uuid primary key default gen_random_uuid(),
  email text not null unique check (char_length(email) <= 200 and email = lower(email) and email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  created_at timestamptz not null default now()
);

-- recipient_id nul = tous les clients inscrits
create table public.client_messages (
  id uuid primary key default gen_random_uuid(),
  recipient_id uuid references auth.users(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 120),
  body text not null check (char_length(body) between 1 and 2000),
  created_at timestamptz not null default now()
);
create index on public.client_messages (recipient_id, created_at desc);

create table public.activity_logs (
  id bigint generated always as identity primary key,
  actor_id uuid,
  action text not null,
  entity text not null,
  label text not null default '',
  created_at timestamptz not null default now()
);
create index on public.activity_logs (created_at desc);

create function public.log_activity() returns trigger
language plpgsql security definer set search_path = '' as $$
declare r jsonb;
begin
  if tg_op = 'DELETE' then r := to_jsonb(old); else r := to_jsonb(new); end if;
  insert into public.activity_logs (actor_id, action, entity, label)
  values (auth.uid(), lower(tg_op), tg_table_name,
    coalesce(r->>'reference', r->>'name', r->>'title', r->>'key', r->>'role', '')
      || case when tg_table_name = 'booking_requests' then ' → ' || (r->>'status') else '' end);
  return null;
end $$;

create trigger log_destinations after insert or update or delete on public.destinations for each row execute function public.log_activity();
create trigger log_circuits after insert or update or delete on public.circuits for each row execute function public.log_activity();
create trigger log_bookings after insert or update or delete on public.booking_requests for each row execute function public.log_activity();
create trigger log_settings after insert or update or delete on public.site_settings for each row execute function public.log_activity();
create trigger log_messages after insert or delete on public.client_messages for each row execute function public.log_activity();
create trigger log_roles after insert or update or delete on public.user_roles for each row execute function public.log_activity();
-- Seules les suppressions d'abonnés sont tracées, sans recopier l'adresse.
create trigger log_subscribers after delete on public.subscribers for each row execute function public.log_activity();

create function public.log_session(event text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null or event not in ('login', 'logout') then return; end if;
  insert into public.activity_logs (actor_id, action, entity) values (auth.uid(), event, 'session');
end $$;
revoke execute on function public.log_session(text) from public, anon;
grant execute on function public.log_session(text) to authenticated;

revoke all on public.site_settings, public.subscribers, public.client_messages, public.activity_logs from anon, authenticated;
grant select on public.site_settings to anon, authenticated;
grant insert, update on public.site_settings to authenticated;
grant insert (email) on public.subscribers to anon, authenticated;
grant select, delete on public.subscribers to authenticated;
grant select, insert (recipient_id, title, body), delete on public.client_messages to authenticated;
grant select on public.activity_logs to authenticated;

alter table public.site_settings enable row level security;
alter table public.subscribers enable row level security;
alter table public.client_messages enable row level security;
alter table public.activity_logs enable row level security;

create policy "lire les paramètres" on public.site_settings for select to anon, authenticated using (true);
create policy "gérer les paramètres" on public.site_settings for all to authenticated
  using (public.has_role('super_admin','admin')) with check (public.has_role('super_admin','admin'));

create policy "s'abonner" on public.subscribers for insert to anon, authenticated with check (true);
create policy "voir les abonnés" on public.subscribers for select to authenticated using (public.has_role('super_admin','admin'));
create policy "retirer un abonné" on public.subscribers for delete to authenticated using (public.has_role('super_admin','admin'));

create policy "lire ses messages" on public.client_messages for select to authenticated
  using (recipient_id is null or recipient_id = auth.uid() or public.has_role('super_admin','admin','booking_manager'));
create policy "envoyer un message" on public.client_messages for insert to authenticated
  with check (public.has_role('super_admin','admin','booking_manager'));
create policy "supprimer un message" on public.client_messages for delete to authenticated
  using (public.has_role('super_admin','admin','booking_manager'));

create policy "lire le journal" on public.activity_logs for select to authenticated using (public.has_role('super_admin','admin'));

commit;
