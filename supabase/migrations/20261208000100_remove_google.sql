-- Log masuk Google dibuang: pendaftaran hanya melalui emel + kata laluan.
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  v_role public.user_role;
begin
  v_role := case new.raw_user_meta_data ->> 'role'
              when 'usahawan' then 'usahawan'::public.user_role
              else 'staff'::public.user_role
            end;
  insert into public.profiles (id, full_name, email, phone, unit_id, role, status)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    new.email,
    coalesce(new.raw_user_meta_data ->> 'phone', ''),
    case when v_role = 'staff' then nullif(new.raw_user_meta_data ->> 'unit_id', '')::uuid end,
    v_role,
    case when v_role = 'staff' then 'menunggu'::public.account_status else 'aktif'::public.account_status end
  );
  return new;
end;
$$;
revoke execute on function public.handle_new_user() from public, anon, authenticated;
