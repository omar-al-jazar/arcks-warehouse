-- Bookings become the one record of who has which gear on which dates.
-- * order_ref groups the rows of one order (a web cart or a staff booking).
-- * source says where it came from: the public site or staff (phone, WhatsApp, walk-in).
-- * checkout_order_id links a booking to the desk checkout made when the gear is handed over.
-- Owner and manager both confirm, cancel and add bookings; the overlap
-- constraint from 0007 still stops two live bookings on the same days.

alter table public.bookings
  add column source text not null default 'web' check (source in ('web', 'staff')),
  add column order_ref uuid,
  add column note text,
  add column checkout_order_id bigint references public.checkout_orders (id) on delete set null;

-- A web cart inserted all its rows in one statement, so they share phone and created_at.
update public.bookings as b
set order_ref = g.ref
from (
  select customer_phone, created_at, gen_random_uuid() as ref
  from public.bookings
  group by customer_phone, created_at
) as g
where b.customer_phone = g.customer_phone and b.created_at = g.created_at;

alter table public.bookings
  alter column order_ref set default gen_random_uuid(),
  alter column order_ref set not null;

create index bookings_order_ref_idx on public.bookings using btree (order_ref);
create index bookings_start_date_idx on public.bookings using btree (start_date);

drop policy if exists "Owner can update bookings" on public.bookings;

create policy "Staff can update bookings"
on public.bookings for update
to authenticated
using ( true )
with check ( true );

create policy "Staff can add bookings"
on public.bookings for insert
to authenticated
with check ( source = 'staff' );

-- Hand over every confirmed piece of one order: one desk checkout, gear out,
-- bookings marked out. All pieces or none.
create or replace function public.hand_over_booking(p_order_ref uuid)
returns bigint
language plpgsql
security definer
set search_path = public
as $$
declare
  v_first public.bookings%rowtype;
  v_order_id bigint;
  v_booking record;
  v_status public.equipment_status;
begin
  select * into v_first from public.bookings
  where order_ref = p_order_ref and status = 'confirmed'
  order by id limit 1;

  if v_first.id is null then
    raise exception 'This booking is not confirmed, or it was already handed over';
  end if;

  insert into public.checkout_orders (project_name, renter_name, checked_out_by, due_date)
  values (
    'Booking ' || v_first.customer_phone,
    v_first.customer_name,
    (select auth.uid()),
    -- Due back on the return day, 6 PM Riyadh.
    (v_first.end_date + time '18:00') at time zone 'Asia/Riyadh'
  )
  returning id into v_order_id;

  for v_booking in
    select b.id, b.equipment_id, e.name
    from public.bookings b join public.equipment e on e.id = b.equipment_id
    where b.order_ref = p_order_ref and b.status = 'confirmed'
    order by b.id
    for update of b
  loop
    select status into v_status from public.equipment where id = v_booking.equipment_id for update;
    if v_status <> 'available' then
      raise exception '"%" is not on the shelf (it is %)', v_booking.name, v_status;
    end if;

    insert into public.checkout_items (order_id, equipment_id) values (v_order_id, v_booking.equipment_id);
    update public.equipment set status = 'checked_out' where id = v_booking.equipment_id;
    update public.bookings set status = 'out', checkout_order_id = v_order_id where id = v_booking.id;
  end loop;

  return v_order_id;
end;
$$;

grant execute on function public.hand_over_booking(uuid) to authenticated;

-- Same as 0002, plus: returning a piece that went out on a booking marks that booking returned.
create or replace function public.return_by_barcode(p_barcode text)
returns table (item_name text, project_name text)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_equipment_id bigint;
  v_status public.equipment_status;
  v_item_name text;
  v_checkout_item_id bigint;
  v_order_id bigint;
  v_project_name text;
  v_remaining int;
begin
  select id, status, name into v_equipment_id, v_status, v_item_name
  from public.equipment where barcode = p_barcode;

  if v_equipment_id is null then
    raise exception 'No equipment found for barcode "%"', p_barcode;
  end if;
  if v_status <> 'checked_out' then
    raise exception '"%" is not currently checked out', v_item_name;
  end if;

  select id, order_id into v_checkout_item_id, v_order_id
  from public.checkout_items
  where equipment_id = v_equipment_id and returned_at is null
  limit 1;

  if v_checkout_item_id is null then
    raise exception 'Could not find an active checkout record for "%"', v_item_name;
  end if;

  update public.checkout_items
    set returned_at = now(), returned_by = (select auth.uid())
    where id = v_checkout_item_id;
  update public.equipment set status = 'available' where id = v_equipment_id;
  update public.bookings set status = 'returned'
    where checkout_order_id = v_order_id and equipment_id = v_equipment_id and status = 'out';

  select count(*) into v_remaining from public.checkout_items
  where order_id = v_order_id and returned_at is null;

  if v_remaining = 0 then
    update public.checkout_orders set status = 'completed', returned_at = now() where id = v_order_id;
  end if;

  select co.project_name into v_project_name from public.checkout_orders co where co.id = v_order_id;

  return query select v_item_name, v_project_name;
end;
$$;

-- Same as 0002, plus: a desk checkout may not take a piece that a live booking
-- (confirmed, or a hold still running) needs before the checkout's due date.
create or replace function public.create_checkout(
  p_project_name text,
  p_renter_name text,
  p_due_date timestamptz,
  p_equipment_ids bigint[]
)
returns bigint
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order_id bigint;
  v_equipment_id bigint;
  v_status public.equipment_status;
  v_name text;
  v_clash record;
  v_today date := (now() at time zone 'Asia/Riyadh')::date;
  v_due date := (p_due_date at time zone 'Asia/Riyadh')::date;
begin
  if p_equipment_ids is null or array_length(p_equipment_ids, 1) is null then
    raise exception 'No equipment selected';
  end if;

  insert into public.checkout_orders (project_name, renter_name, checked_out_by, due_date)
  values (p_project_name, p_renter_name, (select auth.uid()), p_due_date)
  returning id into v_order_id;

  foreach v_equipment_id in array p_equipment_ids loop
    select status, name into v_status, v_name from public.equipment where id = v_equipment_id for update;

    if v_status is null then
      raise exception 'Equipment % not found', v_equipment_id;
    end if;
    if v_status <> 'available' then
      raise exception 'Equipment % is not available', v_equipment_id;
    end if;

    select customer_name, start_date into v_clash
    from public.bookings
    where equipment_id = v_equipment_id
      and (status = 'confirmed' or (status = 'held' and held_until > now()))
      and daterange(start_date, end_date, '[)') && daterange(v_today, greatest(v_due, v_today) + 1, '[)')
    order by start_date
    limit 1;
    if found then
      raise exception '"%" is booked for % from %. Pick another piece or an earlier due date', v_name, v_clash.customer_name, v_clash.start_date;
    end if;

    insert into public.checkout_items (order_id, equipment_id) values (v_order_id, v_equipment_id);
    update public.equipment set status = 'checked_out' where id = v_equipment_id;
  end loop;

  return v_order_id;
end;
$$;
