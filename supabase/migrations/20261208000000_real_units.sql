-- Senarai unit sebenar MARA Negeri Pulau Pinang
update public.units set name = case name
  when 'Unit Pembangunan Usahawan' then 'Unit Pembiayaan'
  when 'Unit Latihan & Kemahiran' then 'Unit Pelajaran & Kerjaya'
  when 'Unit Pentadbiran' then 'Unit Admin' end
where name in ('Unit Pembangunan Usahawan', 'Unit Latihan & Kemahiran', 'Unit Pentadbiran');

insert into public.units (name) values
  ('Unit PUSMA'), ('Unit Infrastruktur Komersial'), ('Unit Kawalan Kredit'), ('Unit Teknikal')
on conflict (name) do nothing;
