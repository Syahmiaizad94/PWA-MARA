-- PWA MARA: skema awal
-- Peranan: ketua_unit, staff, usahawan

create type public.user_role as enum ('ketua_unit', 'staff', 'usahawan');
create type public.review_status as enum ('menunggu', 'lulus', 'ditolak');

-- Unit ---------------------------------------------------------------------
create table public.units (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  created_at timestamptz not null default now()
);

insert into public.units (name) values
  ('Unit Pembangunan Usahawan'),
  ('Unit Latihan & Kemahiran'),
  ('Unit Pentadbiran');

-- Profil -------------------------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null,
  email text not null,
  phone text not null,
  unit_id uuid references public.units (id),
  role public.user_role not null default 'staff',
  created_at timestamptz not null default now()
);
create index on public.profiles (unit_id);

-- Fungsi bantuan (security definer supaya RLS tidak berulang) -------------
create or replace function public.my_role() returns public.user_role
language sql stable security definer set search_path = public as $$
  select role from public.profiles where id = auth.uid()
$$;

create or replace function public.my_unit() returns uuid
language sql stable security definer set search_path = public as $$
  select unit_id from public.profiles where id = auth.uid()
$$;

create or replace function public.is_ketua_of(p_unit uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'ketua_unit' and unit_id = p_unit
  )
$$;

-- Profil dicipta automatik semasa daftar. Daftar sendiri hanya boleh
-- sebagai staff atau usahawan; ketua unit dilantik oleh admin.
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  v_role public.user_role;
begin
  v_role := case new.raw_user_meta_data ->> 'role'
              when 'usahawan' then 'usahawan'::public.user_role
              else 'staff'::public.user_role
            end;
  insert into public.profiles (id, full_name, email, phone, unit_id, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    new.email,
    coalesce(new.raw_user_meta_data ->> 'phone', ''),
    nullif(new.raw_user_meta_data ->> 'unit_id', '')::uuid,
    v_role
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Pengguna tidak boleh tukar peranan/unit sendiri
create or replace function public.guard_profile_update() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() = old.id and (new.role <> old.role or new.unit_id is distinct from old.unit_id) then
    raise exception 'Tidak dibenarkan menukar peranan atau unit sendiri';
  end if;
  return new;
end;
$$;

create trigger profiles_guard
  before update on public.profiles
  for each row execute function public.guard_profile_update();

-- Pencapaian staff -----------------------------------------------------------
create sequence public.cert_seq;

create table public.achievements (
  id uuid primary key default gen_random_uuid(),
  staff_id uuid not null references public.profiles (id) on delete cascade,
  unit_id uuid not null references public.units (id),
  title text not null,
  category text not null,
  description text,
  achieved_on date not null,
  proof_path text,
  status public.review_status not null default 'menunggu',
  review_note text,
  reviewed_by uuid references public.profiles (id),
  reviewed_at timestamptz,
  cert_no text unique,
  created_at timestamptz not null default now()
);
create index on public.achievements (unit_id, status);
create index on public.achievements (staff_id);

-- Kursus anjuran unit ---------------------------------------------------------
create table public.courses (
  id uuid primary key default gen_random_uuid(),
  unit_id uuid not null references public.units (id),
  title text not null,
  description text,
  location text,
  start_date date not null,
  end_date date,
  capacity int,
  is_open boolean not null default true,
  created_by uuid references public.profiles (id),
  created_at timestamptz not null default now()
);
create index on public.courses (unit_id);

create table public.course_applications (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses (id) on delete cascade,
  usahawan_id uuid not null references public.profiles (id) on delete cascade,
  note text,
  status public.review_status not null default 'menunggu',
  review_note text,
  reviewed_by uuid references public.profiles (id),
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  unique (course_id, usahawan_id)
);
create index on public.course_applications (usahawan_id);

-- RLS ---------------------------------------------------------------------------
alter table public.units enable row level security;
alter table public.profiles enable row level security;
alter table public.achievements enable row level security;
alter table public.courses enable row level security;
alter table public.course_applications enable row level security;

-- Unit boleh dibaca semua (perlu semasa daftar)
create policy "units dibaca semua" on public.units for select using (true);

-- Profil
create policy "lihat profil sendiri" on public.profiles for select
  using (id = auth.uid());
create policy "ketua lihat profil unit" on public.profiles for select
  using (public.is_ketua_of(unit_id));
create policy "ketua lihat pemohon kursus unit" on public.profiles for select
  using (exists (
    select 1 from public.course_applications a
    join public.courses c on c.id = a.course_id
    where a.usahawan_id = profiles.id and public.is_ketua_of(c.unit_id)
  ));
create policy "kemaskini profil sendiri" on public.profiles for update
  using (id = auth.uid()) with check (id = auth.uid());

-- Pencapaian
create policy "staff lihat pencapaian sendiri" on public.achievements for select
  using (staff_id = auth.uid());
create policy "ketua lihat pencapaian unit" on public.achievements for select
  using (public.is_ketua_of(unit_id));
create policy "staff hantar pencapaian" on public.achievements for insert
  with check (
    staff_id = auth.uid()
    and unit_id = public.my_unit()
    and public.my_role() in ('staff', 'ketua_unit')
    and status = 'menunggu'
    and reviewed_by is null and cert_no is null
  );
create policy "staff padam pencapaian menunggu" on public.achievements for delete
  using (staff_id = auth.uid() and status = 'menunggu');

-- Kursus
create policy "kursus dibaca pengguna log masuk" on public.courses for select
  using (auth.uid() is not null);
create policy "ketua cipta kursus" on public.courses for insert
  with check (public.is_ketua_of(unit_id) and created_by = auth.uid());
create policy "ketua kemaskini kursus" on public.courses for update
  using (public.is_ketua_of(unit_id)) with check (public.is_ketua_of(unit_id));
create policy "ketua padam kursus" on public.courses for delete
  using (public.is_ketua_of(unit_id));

-- Permohonan kursus
create policy "usahawan lihat permohonan sendiri" on public.course_applications for select
  using (usahawan_id = auth.uid());
create policy "ketua lihat permohonan unit" on public.course_applications for select
  using (exists (select 1 from public.courses c where c.id = course_id and public.is_ketua_of(c.unit_id)));
create policy "usahawan mohon kursus" on public.course_applications for insert
  with check (
    usahawan_id = auth.uid()
    and public.my_role() = 'usahawan'
    and status = 'menunggu' and reviewed_by is null
    and exists (select 1 from public.courses c where c.id = course_id and c.is_open)
  );
create policy "usahawan batal permohonan menunggu" on public.course_applications for delete
  using (usahawan_id = auth.uid() and status = 'menunggu');

-- Semakan oleh ketua unit (RPC) ------------------------------------------------
create or replace function public.review_achievement(p_id uuid, p_approve boolean, p_note text default null)
returns public.achievements
language plpgsql security definer set search_path = public as $$
declare
  v public.achievements;
begin
  select * into v from public.achievements where id = p_id for update;
  if not found then raise exception 'Pencapaian tidak dijumpai'; end if;
  if not public.is_ketua_of(v.unit_id) then raise exception 'Bukan ketua unit ini'; end if;
  if v.status <> 'menunggu' then raise exception 'Pencapaian sudah disemak'; end if;

  update public.achievements set
    status = case when p_approve then 'lulus'::public.review_status else 'ditolak'::public.review_status end,
    review_note = p_note,
    reviewed_by = auth.uid(),
    reviewed_at = now(),
    cert_no = case when p_approve
      then 'MARA/SP/' || to_char(now(), 'YYYY') || '/' || lpad(nextval('public.cert_seq')::text, 5, '0')
      end
  where id = p_id
  returning * into v;
  return v;
end;
$$;

create or replace function public.review_application(p_id uuid, p_approve boolean, p_note text default null)
returns public.course_applications
language plpgsql security definer set search_path = public as $$
declare
  v public.course_applications;
  v_unit uuid;
begin
  select a.* into v from public.course_applications a where a.id = p_id for update;
  if not found then raise exception 'Permohonan tidak dijumpai'; end if;
  select unit_id into v_unit from public.courses where id = v.course_id;
  if not public.is_ketua_of(v_unit) then raise exception 'Bukan ketua unit ini'; end if;
  if v.status <> 'menunggu' then raise exception 'Permohonan sudah disemak'; end if;

  update public.course_applications set
    status = case when p_approve then 'lulus'::public.review_status else 'ditolak'::public.review_status end,
    review_note = p_note,
    reviewed_by = auth.uid(),
    reviewed_at = now()
  where id = p_id
  returning * into v;
  return v;
end;
$$;

-- Nama penyemak untuk e-sijil (staff boleh lihat nama ketua yang meluluskan)
create or replace function public.reviewer_name(p_id uuid) returns text
language sql stable security definer set search_path = public as $$
  select full_name from public.profiles where id = p_id
$$;

revoke execute on function public.review_achievement(uuid, boolean, text) from anon;
revoke execute on function public.review_application(uuid, boolean, text) from anon;
revoke execute on function public.reviewer_name(uuid) from anon;

-- Storan bukti pencapaian -------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit)
values ('bukti', 'bukti', false, 10485760)
on conflict (id) do nothing;

-- Laluan fail: <staff_id>/<nama-fail>
create policy "staff muat naik bukti sendiri" on storage.objects for insert to authenticated
  with check (bucket_id = 'bukti' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "staff lihat bukti sendiri" on storage.objects for select to authenticated
  using (bucket_id = 'bukti' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "staff padam bukti sendiri" on storage.objects for delete to authenticated
  using (bucket_id = 'bukti' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "ketua lihat bukti unit" on storage.objects for select to authenticated
  using (
    bucket_id = 'bukti' and exists (
      select 1 from public.profiles p
      where p.id::text = (storage.foldername(name))[1] and public.is_ketua_of(p.unit_id)
    )
  );
