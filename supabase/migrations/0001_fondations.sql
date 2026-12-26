-- PROPOSITION : à valider avant exécution. Lancer d'abord supabase/diagnostic.sql.
-- Ne supprime rien. Si une table existe déjà, tout est annulé (transaction).
begin;

create type public.app_role as enum ('super_admin','admin','booking_manager','finance_manager','content_manager','customer');
create type public.booking_status as enum ('pending','awaiting_payment','confirmed','cancelled','completed');

-- Comptes ---------------------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '' check (char_length(full_name) <= 100),
  phone text not null default '' check (char_length(phone) <= 20),
  created_at timestamptz not null default now()
);

-- Un compte sans ligne ici est un simple client. Aucune écriture possible depuis le site.
create table public.user_roles (
  user_id uuid not null references auth.users(id) on delete cascade,
  role public.app_role not null,
  primary key (user_id, role)
);

create function public.has_role(variadic roles public.app_role[]) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.user_roles r where r.user_id = auth.uid() and r.role = any(roles))
$$;

create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id) values (new.id);
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();
insert into public.profiles (id) select id from auth.users on conflict do nothing;

-- Catalogue -------------------------------------------------------------
create table public.destinations (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9-]+$'),
  name text not null,
  category text not null,
  area text not null default '',
  short_description text not null default '',
  description text not null default '',
  latitude double precision check (latitude between -90 and 90),
  longitude double precision check (longitude between -180 and 180),
  duration text not null default '',
  tips text[] not null default '{}',
  outside_menabe boolean not null default false,
  published boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.circuits (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9-]+$'),
  name text not null,
  summary text not null default '',
  program jsonb not null default '[]' check (jsonb_typeof(program) = 'array'),
  published boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.circuit_destinations (
  circuit_id uuid not null references public.circuits(id) on delete cascade,
  destination_id uuid not null references public.destinations(id) on delete restrict,
  position int not null check (position > 0),
  primary key (circuit_id, position)
);
create index on public.circuit_destinations (destination_id);

-- Demandes de réservation (sans prix : il sera calculé côté serveur) ----
create table public.booking_requests (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique default 'MT-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 10)),
  user_id uuid not null default auth.uid() references auth.users(id) on delete restrict,
  circuit_id uuid references public.circuits(id),
  destination_id uuid references public.destinations(id),
  travel_date date not null,
  travelers int not null check (travelers between 1 and 20),
  message text not null default '' check (char_length(message) <= 1000),
  status public.booking_status not null default 'pending',
  created_at timestamptz not null default now(),
  check (num_nonnulls(circuit_id, destination_id) = 1)
);
create index on public.booking_requests (user_id, created_at desc);

create table public.booking_status_history (
  id bigint generated always as identity primary key,
  booking_id uuid not null references public.booking_requests(id) on delete cascade,
  status public.booking_status not null,
  changed_by uuid,
  changed_at timestamptz not null default now()
);
create index on public.booking_status_history (booking_id);

create function public.log_booking_status() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'INSERT' or new.status is distinct from old.status then
    insert into public.booking_status_history (booking_id, status, changed_by) values (new.id, new.status, auth.uid());
  end if;
  return new;
end $$;
create trigger booking_status_log after insert or update on public.booking_requests
  for each row execute function public.log_booking_status();

-- Droits : on retire tout, puis on n'accorde que le nécessaire -----------
revoke all on public.profiles, public.user_roles, public.destinations, public.circuits,
  public.circuit_destinations, public.booking_requests, public.booking_status_history from anon, authenticated;

grant select on public.destinations, public.circuits, public.circuit_destinations to anon, authenticated;
grant insert, update, delete on public.destinations, public.circuits, public.circuit_destinations to authenticated;
grant select, update (full_name, phone) on public.profiles to authenticated;
grant select on public.user_roles, public.booking_status_history to authenticated;
grant select, insert (circuit_id, destination_id, travel_date, travelers, message), update (status)
  on public.booking_requests to authenticated;

alter table public.profiles enable row level security;
alter table public.user_roles enable row level security;
alter table public.destinations enable row level security;
alter table public.circuits enable row level security;
alter table public.circuit_destinations enable row level security;
alter table public.booking_requests enable row level security;
alter table public.booking_status_history enable row level security;

create policy "lire son profil" on public.profiles for select to authenticated
  using (id = auth.uid() or public.has_role('super_admin','admin','booking_manager'));
create policy "modifier son profil" on public.profiles for update to authenticated
  using (id = auth.uid()) with check (id = auth.uid());

create policy "lire ses rôles" on public.user_roles for select to authenticated
  using (user_id = auth.uid() or public.has_role('super_admin'));

create policy "destinations publiées" on public.destinations for select to anon, authenticated using (published);
create policy "gestion destinations" on public.destinations for all to authenticated
  using (public.has_role('super_admin','admin','content_manager'))
  with check (public.has_role('super_admin','admin','content_manager'));

create policy "circuits publiés" on public.circuits for select to anon, authenticated using (published);
create policy "gestion circuits" on public.circuits for all to authenticated
  using (public.has_role('super_admin','admin','content_manager'))
  with check (public.has_role('super_admin','admin','content_manager'));

create policy "étapes publiées" on public.circuit_destinations for select to anon, authenticated
  using (exists (select 1 from public.circuits c where c.id = circuit_id and c.published)
     and exists (select 1 from public.destinations d where d.id = destination_id and d.published));
create policy "gestion étapes" on public.circuit_destinations for all to authenticated
  using (public.has_role('super_admin','admin','content_manager'))
  with check (public.has_role('super_admin','admin','content_manager'));

create policy "lire ses demandes" on public.booking_requests for select to authenticated
  using (user_id = auth.uid() or public.has_role('super_admin','admin','booking_manager','finance_manager'));
create policy "créer sa demande" on public.booking_requests for insert to authenticated
  with check (user_id = auth.uid() and status = 'pending' and travel_date >= current_date);
create policy "traiter les demandes" on public.booking_requests for update to authenticated
  using (public.has_role('super_admin','admin','booking_manager'))
  with check (public.has_role('super_admin','admin','booking_manager'));

create policy "lire l'historique" on public.booking_status_history for select to authenticated
  using (exists (select 1 from public.booking_requests b where b.id = booking_id));

commit;
