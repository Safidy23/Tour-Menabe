-- Prix des destinations et événements. Ne supprime aucune donnée.
begin;

alter table public.destinations
  add column if not exists price_ariary integer check (price_ariary > 0),
  add column if not exists price_demo boolean not null default false;

-- Prix d'EXEMPLE (par personne), à remplacer dans l'administration.
update public.destinations d set price_ariary = v.price, price_demo = true
from (values ('allee-des-baobabs', 60000), ('kirindy', 150000), ('morondava', 80000),
             ('belo-sur-mer', 250000), ('tsiribihina', 400000), ('tsingy-de-bemaraha', 600000)) as v(slug, price)
where d.slug = v.slug and d.price_ariary is null;

create table public.events (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 1 and 120),
  description text not null default '' check (char_length(description) <= 1000),
  place text not null default '' check (char_length(place) <= 120),
  starts_on date not null,
  ends_on date check (ends_on >= starts_on),
  image text not null default 'allee',
  published boolean not null default false,
  is_demo boolean not null default false,
  created_at timestamptz not null default now()
);

revoke all on public.events from anon, authenticated;
grant select on public.events to anon, authenticated;
grant insert, update, delete on public.events to authenticated;
alter table public.events enable row level security;
create policy "événements publiés" on public.events for select to anon, authenticated using (published);
create policy "gestion événements" on public.events for all to authenticated
  using (public.has_role('super_admin','admin','content_manager'))
  with check (public.has_role('super_admin','admin','content_manager'));

insert into public.events (title, description, place, starts_on, image, published, is_demo) values
  ('Sortie photo aux baobabs', 'Une soirée pour saisir la lumière sur l’allée.', 'Allée des Baobabs', '2027-05-15', 'allee-2', true, true),
  ('Journée au fil de la mangrove', 'Pirogue et rencontre au village.', 'Morondava', '2027-06-12', 'mangrove', true, true);

-- Journal d'activité, si la migration 0004 est en place.
do $$ begin
  if to_regprocedure('public.log_activity()') is not null then
    create trigger log_events after insert or update or delete on public.events for each row execute function public.log_activity();
  end if;
end $$;

commit;
