-- Step 1: Role helper function
create or replace function public.current_user_role()
returns text
language sql
security definer
stable
set search_path = public
as $$
  select role from public.profiles where id = auth.uid()
$$;

-- Step 2: shoots — photographer writes, public reads (unchanged)
drop policy if exists "authenticated_insert_shoots" on public.shoots;
drop policy if exists "authenticated_update_shoots" on public.shoots;
drop policy if exists "authenticated_delete_shoots" on public.shoots;

create policy "photographer_insert_shoots" on public.shoots
  for insert to authenticated
  with check (public.current_user_role() = 'photographer');

create policy "photographer_update_shoots" on public.shoots
  for update to authenticated
  using (public.current_user_role() = 'photographer')
  with check (public.current_user_role() = 'photographer');

create policy "photographer_delete_shoots" on public.shoots
  for delete to authenticated
  using (public.current_user_role() = 'photographer');

-- Step 3: bookings — clients see own, photographer sees all
drop policy if exists "authenticated_read_bookings" on public.bookings;
drop policy if exists "authenticated_insert_bookings" on public.bookings;
drop policy if exists "authenticated_update_bookings" on public.bookings;

create policy "anyone_insert_bookings" on public.bookings
  for insert with check (true);

create policy "client_or_photographer_read_bookings" on public.bookings
  for select to authenticated
  using (
    client_id = auth.uid()
    or public.current_user_role() = 'photographer'
  );

create policy "photographer_update_bookings" on public.bookings
  for update to authenticated
  using (public.current_user_role() = 'photographer')
  with check (public.current_user_role() = 'photographer');

-- Step 4: photographer_config — photographer only
drop policy if exists "authenticated_read_photographer_config" on public.photographer_config;
drop policy if exists "authenticated_insert_photographer_config" on public.photographer_config;
drop policy if exists "authenticated_update_photographer_config" on public.photographer_config;

create policy "photographer_read_config" on public.photographer_config
  for select to authenticated
  using (public.current_user_role() = 'photographer');

create policy "photographer_insert_config" on public.photographer_config
  for insert to authenticated
  with check (public.current_user_role() = 'photographer');

create policy "photographer_update_config" on public.photographer_config
  for update to authenticated
  using (public.current_user_role() = 'photographer')
  with check (public.current_user_role() = 'photographer');

-- Step 5: photographer_locations — photographer inserts, public reads
drop policy if exists "photographer_locations_insert" on public.photographer_locations;

create policy "photographer_only_insert_locations" on public.photographer_locations
  for insert to authenticated
  with check (public.current_user_role() = 'photographer');

-- Step 6: booking_events — photographer full access, clients read own
drop policy if exists "booking_events_client_read" on public.booking_events;

create policy "booking_events_read" on public.booking_events
  for select to authenticated
  using (
    public.current_user_role() = 'photographer'
    or booking_id in (
      select id from public.bookings where client_id = auth.uid()
    )
  );

create policy "photographer_insert_booking_events" on public.booking_events
  for insert to authenticated
  with check (public.current_user_role() = 'photographer');

-- Step 7: Set clipforce9@gmail.com as photographer
update public.profiles
set role = 'photographer'
where email = 'clipforce9@gmail.com';
