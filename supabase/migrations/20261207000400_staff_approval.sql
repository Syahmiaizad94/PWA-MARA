-- Staff baru perlu disahkan oleh ketua unit; usahawan tiada unit.
create type public.account_status as enum ('aktif', 'menunggu', 'ditolak');
alter table public.profiles add column status public.account_status not null default 'aktif';
alter table public.profiles add column status_note text;
alter table public.profiles add column status_reviewed_by uuid references public.profiles (id);
alter table public.profiles add column status_reviewed_at timestamptz;

update public.profiles set unit_id = null where role = 'usahawan';

create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  v_role public.user_role;
  v_provider text := coalesce(new.raw_app_meta_data ->> 'provider', 'email');
begin
  if v_provider <> 'email' then
    v_role := 'usahawan';
  else
    v_role := case new.raw_user_meta_data ->> 'role'
                when 'usahawan' then 'usahawan'::public.user_role
                else 'staff'::public.user_role
              end;
  end if;
  insert into public.profiles (id, full_name, email, phone, unit_id, role, status)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name', ''),
    new.email,
    coalesce(new.raw_user_meta_data ->> 'phone', ''),
    case when v_role = 'staff' then nullif(new.raw_user_meta_data ->> 'unit_id', '')::uuid end,
    v_role,
    case when v_role = 'staff' then 'menunggu'::public.account_status else 'aktif'::public.account_status end
  );
  return new;
end;
$$;

-- Pengguna tidak boleh ubah peranan, unit atau status sendiri
create or replace function public.guard_profile_update() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() = old.id and (
    new.role <> old.role
    or new.unit_id is distinct from old.unit_id
    or new.status <> old.status
    or new.status_reviewed_by is distinct from old.status_reviewed_by
  ) then
    raise exception 'Tidak dibenarkan menukar peranan, unit atau status sendiri';
  end if;
  return new;
end;
$$;

create or replace function public.my_status() returns public.account_status
language sql stable security definer set search_path = public as $$
  select status from public.profiles where id = auth.uid()
$$;

-- Ketua unit mesti aktif
create or replace function public.is_ketua_of(p_unit uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'ketua_unit' and unit_id = p_unit and status = 'aktif'
  )
$$;

-- Hanya staff aktif boleh hantar pencapaian / muat naik bukti
alter policy "staff hantar pencapaian" on public.achievements
  with check (
    staff_id = auth.uid()
    and unit_id = public.my_unit()
    and public.my_role() in ('staff', 'ketua_unit')
    and public.my_status() = 'aktif'
    and status = 'menunggu'
    and reviewed_by is null and cert_no is null
  );

alter policy "staff muat naik bukti sendiri" on storage.objects
  with check (
    bucket_id = 'bukti'
    and (storage.foldername(name))[1] = auth.uid()::text
    and public.my_status() = 'aktif'
    and public.my_role() in ('staff', 'ketua_unit')
  );

-- Ketua unit sahkan / tolak pendaftaran staff unitnya
create or replace function public.review_staff(p_id uuid, p_approve boolean, p_note text default null)
returns public.profiles
language plpgsql security definer set search_path = public as $$
declare
  v public.profiles;
begin
  select * into v from public.profiles where id = p_id for update;
  if not found then raise exception 'Staff tidak dijumpai'; end if;
  if v.role <> 'staff' then raise exception 'Bukan akaun staff'; end if;
  if not public.is_ketua_of(v.unit_id) then raise exception 'Bukan ketua unit ini'; end if;
  if v.status <> 'menunggu' then raise exception 'Pendaftaran sudah disemak'; end if;
  update public.profiles set
    status = case when p_approve then 'aktif'::public.account_status else 'ditolak'::public.account_status end,
    status_note = p_note,
    status_reviewed_by = auth.uid(),
    status_reviewed_at = now()
  where id = p_id
  returning * into v;
  return v;
end;
$$;

revoke execute on function public.handle_new_user() from public, anon, authenticated;
revoke execute on function public.guard_profile_update() from public, anon, authenticated;
revoke execute on function public.my_status() from public, anon;
revoke execute on function public.review_staff(uuid, boolean, text) from public, anon;
grant execute on function public.my_status() to authenticated;
grant execute on function public.review_staff(uuid, boolean, text) to authenticated;
