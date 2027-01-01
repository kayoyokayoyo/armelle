-- =====================================================================
-- KMA Légal — Suivi réel de présence (last_seen_at)
-- =====================================================================

alter table public.profiles
  add column if not exists last_seen_at timestamptz;

alter table public.clients
  add column if not exists last_seen_at timestamptz;

create index if not exists idx_profiles_last_seen_at on public.profiles (last_seen_at desc);
create index if not exists idx_clients_last_seen_at on public.clients (last_seen_at desc);

-- Activer Supabase Realtime sur messages et notifications (idempotent)
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'messages'
  ) then
    alter publication supabase_realtime add table public.messages;
  end if;

  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'notifications'
  ) then
    alter publication supabase_realtime add table public.notifications;
  end if;
end $$;
