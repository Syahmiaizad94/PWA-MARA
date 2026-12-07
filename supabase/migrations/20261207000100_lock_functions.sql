-- Hadkan fungsi security definer: tiada akses anon; fungsi trigger tidak boleh dipanggil melalui API
revoke execute on function public.handle_new_user() from public, anon, authenticated;
revoke execute on function public.guard_profile_update() from public, anon, authenticated;
revoke execute on function public.my_role() from public, anon;
revoke execute on function public.my_unit() from public, anon;
revoke execute on function public.is_ketua_of(uuid) from public, anon;
revoke execute on function public.review_achievement(uuid, boolean, text) from public, anon;
revoke execute on function public.review_application(uuid, boolean, text) from public, anon;
revoke execute on function public.reviewer_name(uuid) from public, anon;
grant execute on function public.my_role() to authenticated;
grant execute on function public.my_unit() to authenticated;
grant execute on function public.is_ketua_of(uuid) to authenticated;
grant execute on function public.review_achievement(uuid, boolean, text) to authenticated;
grant execute on function public.review_application(uuid, boolean, text) to authenticated;
grant execute on function public.reviewer_name(uuid) to authenticated;
