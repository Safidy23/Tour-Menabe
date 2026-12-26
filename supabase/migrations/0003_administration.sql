-- Ajouts pour l'administration. Ne supprime aucune donnée.
begin;

alter table public.destinations
  add column if not exists images text[] not null default '{}',
  add column if not exists activities text[] not null default '{}';
alter table public.circuits add column if not exists image text not null default '';

-- E-mail recopié depuis le compte, lisible par son propriétaire et l'équipe (RLS existante), non modifiable.
alter table public.profiles add column if not exists email text not null default '';
update public.profiles p set email = coalesce(u.email, '') from auth.users u where u.id = p.id;

create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, email) values (new.id, coalesce(new.email, ''));
  return new;
end $$;

create or replace function public.sync_user_email() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  update public.profiles set email = coalesce(new.email, '') where id = new.id;
  return new;
end $$;
drop trigger if exists on_auth_user_email on auth.users;
create trigger on_auth_user_email after update of email on auth.users
  for each row execute function public.sync_user_email();

commit;
