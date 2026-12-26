-- Réservation : contrôles et prix calculés par la base. Nécessite 0005. Ne supprime aucune donnée.
begin;

alter table public.booking_requests
  add column if not exists contact_name text not null default '' check (char_length(contact_name) <= 100),
  add column if not exists contact_phone text not null default '' check (char_length(contact_phone) <= 20),
  add column if not exists unit_price integer,
  add column if not exists total_price bigint,
  add column if not exists price_demo boolean not null default false;

grant insert (contact_name, contact_phone) on public.booking_requests to authenticated;

create function public.prepare_booking() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  -- Sérialise les envois d'un même compte : deux requêtes simultanées ne contournent pas les limites.
  perform pg_advisory_xact_lock(hashtextextended(new.user_id::text, 0));

  new.status := 'pending';
  new.created_at := now();
  new.unit_price := null;
  new.total_price := null;
  new.price_demo := false;

  if new.travel_date <= current_date or new.travel_date > current_date + 730 then
    raise exception 'MT_DATE';
  end if;

  if new.destination_id is not null then
    select d.price_ariary, d.price_demo into new.unit_price, new.price_demo
      from public.destinations d where d.id = new.destination_id and d.published;
    if not found then raise exception 'MT_UNAVAILABLE'; end if;
    new.total_price := new.unit_price::bigint * new.travelers;
  elsif not exists (select 1 from public.circuits c where c.id = new.circuit_id and c.published) then
    raise exception 'MT_UNAVAILABLE';
  end if;

  if exists (select 1 from public.booking_requests b
      where b.user_id = new.user_id and b.travel_date = new.travel_date and b.status <> 'cancelled'
        and b.destination_id is not distinct from new.destination_id
        and b.circuit_id is not distinct from new.circuit_id) then
    raise exception 'MT_DUPLICATE';
  end if;

  if (select count(*) from public.booking_requests b where b.user_id = new.user_id and b.status = 'pending') >= 5
     or (select count(*) from public.booking_requests b where b.user_id = new.user_id and b.created_at > now() - interval '1 day') >= 10 then
    raise exception 'MT_LIMIT';
  end if;
  return new;
end $$;
create trigger booking_prepare before insert on public.booking_requests for each row execute function public.prepare_booking();

-- Le client peut annuler sa propre demande tant qu'elle n'est pas confirmée.
create function public.cancel_my_booking(booking uuid) returns boolean
language plpgsql security definer set search_path = '' as $$
begin
  update public.booking_requests set status = 'cancelled'
    where id = booking and user_id = auth.uid() and status in ('pending', 'awaiting_payment');
  return found;
end $$;
revoke execute on function public.cancel_my_booking(uuid) from public, anon;
grant execute on function public.cancel_my_booking(uuid) to authenticated;

commit;
