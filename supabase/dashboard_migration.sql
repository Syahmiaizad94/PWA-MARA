-- PIC (Ketua Unit + Admin Unit) setara Ketua Unit untuk dasar sedia ada
create or replace function public.is_ketua_of(p_unit uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles
    where id = auth.uid() and role in ('ketua_unit','pic') and unit_id = p_unit and status = 'aktif')
$$;
-- Ketua Unit sahaja (kuasa ke atas Admin Unit)
create or replace function public.is_ketua_unit_of(p_unit uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles
    where id = auth.uid() and role = 'ketua_unit' and unit_id = p_unit and status = 'aktif')
$$;
create or replace function public.is_pengarah() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role in ('pengarah','timbalan_pengarah') and status = 'aktif')
$$;
create or replace function public.is_mara_staff() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid()
    and role in ('staff','pic','ketua_unit','pengarah','timbalan_pengarah') and status = 'aktif')
$$;

-- Senarai staf yang dibenarkan log masuk
create table if not exists public.staff_directory (
  id uuid primary key default gen_random_uuid(),
  ic_hash text not null unique,
  ic_last4 text not null,
  full_name text not null,
  unit_id uuid references public.units(id),
  role public.user_role not null default 'staff',
  user_id uuid unique references auth.users(id) on delete set null,
  added_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  constraint staff_directory_role_chk check (role in ('staff','pic','ketua_unit','pengarah','timbalan_pengarah'))
);
alter table public.staff_directory enable row level security;
create policy "pic lihat staf unit" on public.staff_directory for select using (is_ketua_of(unit_id) or is_pengarah());
create policy "pic tambah staf unit" on public.staff_directory for insert with check (
  user_id is null and is_ketua_of(unit_id) and (role = 'staff' or (role = 'pic' and is_ketua_unit_of(unit_id))));
create policy "pic buang staf unit" on public.staff_directory for delete using (
  is_ketua_of(unit_id) and (role = 'staff' or (role = 'pic' and is_ketua_unit_of(unit_id))));
create policy "ketua tukar staf atau admin" on public.staff_directory for update
  using (is_ketua_unit_of(unit_id) and role in ('staff','pic'))
  with check (is_ketua_unit_of(unit_id) and role in ('staff','pic'));

-- Selaraskan peranan profil bila Ketua Unit tukar staf <-> Admin Unit
create or replace function public.on_staff_changed() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.user_id is not null and (new.role <> old.role or new.full_name <> old.full_name) then
    update public.profiles set role = new.role, full_name = new.full_name where id = new.user_id;
  end if;
  return new;
end $$;
drop trigger if exists staff_changed on public.staff_directory;
create trigger staff_changed after update on public.staff_directory for each row execute function public.on_staff_changed();

-- Bila dibuang dari senarai, akaun disekat
create or replace function public.on_staff_removed() returns trigger
language plpgsql security definer set search_path = public, auth as $$
begin
  if old.user_id is not null then
    update public.profiles set status = 'ditolak', status_note = 'Dibuang dari senarai staf' where id = old.user_id;
    update auth.users set banned_until = 'infinity' where id = old.user_id;
  end if;
  return old;
end $$;
drop trigger if exists staff_removed on public.staff_directory;
create trigger staff_removed after delete on public.staff_directory for each row execute function public.on_staff_removed();

-- Pengaktifan kali pertama: hash no. IC + nama mesti sepadan dengan senarai
create or replace function public.activate_staff(p_ic_hash text, p_name text, p_password text)
returns text language plpgsql security definer set search_path = public, auth, extensions as $$
declare
  d public.staff_directory;
  v_email text;
  v_uid uuid;
begin
  select * into d from public.staff_directory where ic_hash = p_ic_hash;
  if not found then raise exception 'No. IC tiada dalam senarai staf. Sila hubungi PIC unit anda.'; end if;
  if regexp_replace(upper(d.full_name), '[^A-Z]', '', 'g') <> regexp_replace(upper(coalesce(p_name,'')), '[^A-Z]', '', 'g') then
    raise exception 'Nama tidak sepadan dengan rekod. Tulis nama penuh seperti dalam senarai staf.';
  end if;
  if d.user_id is not null then raise exception 'Akaun ini sudah diaktifkan. Sila log masuk.'; end if;
  if length(coalesce(p_password,'')) < 8 then raise exception 'Kata laluan mesti sekurang-kurangnya 8 aksara.'; end if;

  v_email := 's' || left(p_ic_hash, 24) || '@staf.mara';
  select id into v_uid from auth.users where email = v_email;
  if v_uid is null then
    v_uid := gen_random_uuid();
    insert into auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
      raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
      confirmation_token, email_change, email_change_token_new, recovery_token)
    values ('00000000-0000-0000-0000-000000000000', v_uid, 'authenticated', 'authenticated', v_email,
      crypt(p_password, gen_salt('bf')), now(),
      '{"provider":"email","providers":["email"]}', jsonb_build_object('full_name', d.full_name),
      now(), now(), '', '', '', '');
    insert into auth.identities (id, user_id, provider_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
    values (gen_random_uuid(), v_uid, v_uid::text,
      jsonb_build_object('sub', v_uid::text, 'email', v_email, 'email_verified', true), 'email', now(), now(), now());
  else
    update auth.users set encrypted_password = crypt(p_password, gen_salt('bf')), banned_until = null, updated_at = now() where id = v_uid;
  end if;

  update public.profiles set full_name = d.full_name, unit_id = d.unit_id, role = d.role, status = 'aktif', status_note = null
    where id = v_uid;
  update public.staff_directory set user_id = v_uid where id = d.id;
  return v_email;
end $$;
revoke all on function public.activate_staff(text, text, text) from public;
grant execute on function public.activate_staff(text, text, text) to anon, authenticated;

-- Lupa kata laluan: PIC set semula, staf aktifkan semula
create or replace function public.reset_staff_account(p_id uuid) returns void
language plpgsql security definer set search_path = public as $$
declare d public.staff_directory;
begin
  select * into d from public.staff_directory where id = p_id;
  if not found or not (is_pengarah() or (is_ketua_of(d.unit_id) and (d.role = 'staff' or (d.role = 'pic' and is_ketua_unit_of(d.unit_id))))) then
    raise exception 'Tidak dibenarkan';
  end if;
  update public.staff_directory set user_id = null where id = p_id;
end $$;
revoke all on function public.reset_staff_account(uuid) from public;
grant execute on function public.reset_staff_account(uuid) to authenticated;

-- KPI unit
create table if not exists public.kpis (
  id uuid primary key default gen_random_uuid(),
  unit_id uuid not null references public.units(id) on delete cascade,
  title text not null,
  measure text not null default 'bil',
  target numeric not null check (target > 0),
  frequency text not null default 'bulanan' check (frequency in ('harian','bulanan')),
  year int not null default extract(year from now())::int,
  sort int not null default 0,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);
create table if not exists public.kpi_entries (
  id uuid primary key default gen_random_uuid(),
  kpi_id uuid not null references public.kpis(id) on delete cascade,
  entry_date date not null,
  value numeric not null,
  note text,
  updated_by uuid references auth.users(id) on delete set null,
  updated_at timestamptz not null default now(),
  unique (kpi_id, entry_date)
);
alter table public.kpis enable row level security;
alter table public.kpi_entries enable row level security;
create policy "staf mara lihat kpi" on public.kpis for select using (is_mara_staff());
create policy "pic urus kpi" on public.kpis for all using (is_ketua_of(unit_id)) with check (is_ketua_of(unit_id));
create policy "staf mara lihat data kpi" on public.kpi_entries for select using (is_mara_staff());
create policy "pic urus data kpi" on public.kpi_entries for all
  using (exists (select 1 from public.kpis k where k.id = kpi_id and is_ketua_of(k.unit_id)))
  with check (exists (select 1 from public.kpis k where k.id = kpi_id and is_ketua_of(k.unit_id)));

-- Borang daftar kursus usahawan (tanpa akaun)
create table if not exists public.course_registrations (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete cascade,
  full_name text not null check (length(full_name) between 2 and 120),
  phone text not null check (length(phone) between 8 and 20),
  email text,
  business_name text,
  note text,
  created_at timestamptz not null default now()
);
alter table public.course_registrations enable row level security;
create policy "sesiapa daftar kursus dibuka" on public.course_registrations for insert to anon, authenticated
  with check (exists (select 1 from public.courses c where c.id = course_id and c.is_open));
create policy "pic lihat pendaftaran" on public.course_registrations for select
  using (is_pengarah() or exists (select 1 from public.courses c where c.id = course_id and is_ketua_of(c.unit_id)));
create policy "pic padam pendaftaran" on public.course_registrations for delete
  using (exists (select 1 from public.courses c where c.id = course_id and is_ketua_of(c.unit_id)));

create or replace function public.course_registration_counts()
returns table (course_id uuid, total bigint) language sql stable security definer set search_path = public as $$
  select course_id, count(*) from public.course_registrations group by course_id
$$;
grant execute on function public.course_registration_counts() to anon, authenticated;

-- Semua staf MARA boleh lihat pencapaian yang diluluskan dan penilaiannya
create policy "staf mara lihat pencapaian lulus" on public.achievements for select using (status = 'lulus' and is_mara_staff());
create policy "staf mara lihat rating" on public.achievement_ratings for select using (is_mara_staff());
