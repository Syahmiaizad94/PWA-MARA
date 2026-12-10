-- Log masuk Google: akaun baru daripada Google sentiasa menjadi usahawan.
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
  insert into public.profiles (id, full_name, email, phone, unit_id, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name', ''),
    new.email,
    coalesce(new.raw_user_meta_data ->> 'phone', ''),
    case when v_provider = 'email' then nullif(new.raw_user_meta_data ->> 'unit_id', '')::uuid end,
    v_role
  );
  return new;
end;
$$;

-- Usahawan boleh pilih/tukar unit sendiri (pilihan); staff dan ketua unit tidak.
create or replace function public.guard_profile_update() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() = old.id and (
    new.role <> old.role
    or (old.role <> 'usahawan' and new.unit_id is distinct from old.unit_id)
  ) then
    raise exception 'Tidak dibenarkan menukar peranan atau unit sendiri';
  end if;
  return new;
end;
$$;

revoke execute on function public.handle_new_user() from public, anon, authenticated;
revoke execute on function public.guard_profile_update() from public, anon, authenticated;
