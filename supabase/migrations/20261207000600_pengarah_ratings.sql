-- Pengarah menilai unit berdasarkan pencapaian yang diluluskan ketua unit
create or replace function public.is_pengarah() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'pengarah' and status = 'aktif')
$$;

create table public.achievement_ratings (
  id uuid primary key default gen_random_uuid(),
  achievement_id uuid not null unique references public.achievements (id) on delete cascade,
  unit_id uuid not null references public.units (id),
  rating smallint not null check (rating between 1 and 5),
  comment text,
  rated_by uuid not null references public.profiles (id),
  rated_at timestamptz not null default now()
);
create index on public.achievement_ratings (unit_id);
alter table public.achievement_ratings enable row level security;

create policy "pengarah lihat semua rating" on public.achievement_ratings for select
  using (public.is_pengarah());
create policy "ketua lihat rating unit" on public.achievement_ratings for select
  using (public.is_ketua_of(unit_id));

create policy "pengarah lihat pencapaian lulus" on public.achievements for select
  using (status = 'lulus' and public.is_pengarah());
create policy "pengarah lihat profil staff" on public.profiles for select
  using (role in ('staff', 'ketua_unit') and public.is_pengarah());
create policy "pengarah lihat bukti pencapaian lulus" on storage.objects for select to authenticated
  using (
    bucket_id = 'bukti' and public.is_pengarah() and exists (
      select 1 from public.achievements a where a.proof_path = storage.objects.name and a.status = 'lulus'
    )
  );

create or replace function public.rate_achievement(p_id uuid, p_rating smallint, p_comment text default null)
returns public.achievement_ratings
language plpgsql security definer set search_path = public as $$
declare
  a public.achievements;
  r public.achievement_ratings;
begin
  if not public.is_pengarah() then raise exception 'Hanya pengarah boleh menilai'; end if;
  select * into a from public.achievements where id = p_id;
  if not found or a.status <> 'lulus' then raise exception 'Pencapaian belum diluluskan ketua unit'; end if;
  insert into public.achievement_ratings (achievement_id, unit_id, rating, comment, rated_by)
  values (a.id, a.unit_id, p_rating, p_comment, auth.uid())
  on conflict (achievement_id) do update
    set rating = excluded.rating, comment = excluded.comment, rated_by = excluded.rated_by, rated_at = now()
  returning * into r;
  return r;
end;
$$;

revoke execute on function public.is_pengarah() from public, anon;
revoke execute on function public.rate_achievement(uuid, smallint, text) from public, anon;
grant execute on function public.is_pengarah() to authenticated;
grant execute on function public.rate_achievement(uuid, smallint, text) to authenticated;
