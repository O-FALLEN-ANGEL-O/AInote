-- Enable Realtime for core tables
begin;
  alter publication supabase_realtime add table public.notes;
  alter publication supabase_realtime add table public.profiles;
  alter publication supabase_realtime add table public.categories;
  alter publication supabase_realtime add table public.user_settings;
commit;