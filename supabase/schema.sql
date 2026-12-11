-- Highscore-Tabelle für THE RUMSTUTTERER (Supabase / PostgreSQL).
-- Im Supabase-Dashboard unter "SQL Editor" ausführen.

create table if not exists public.scores (
  id             bigint generated always as identity primary key,
  name           text        not null check (char_length(name) between 1 and 16),
  time_ms        integer     not null check (time_ms between 10000 and 7200000),
  wrong_guesses  integer     not null default 0 check (wrong_guesses between 0 and 500),
  interruptions  integer     not null default 0 check (interruptions between 0 and 500),
  created_at     timestamptz not null default now()
);

create index if not exists scores_time_idx on public.scores (time_ms asc);

alter table public.scores enable row level security;

-- Zugriff für Besucher ohne Login (anon): nur lesen und eintragen.
grant select, insert on public.scores to anon;

-- Jeder darf die Bestenliste lesen …
create policy "scores_read" on public.scores
  for select to anon using (true);

-- … und genau einen Eintrag hinzufügen (kein Update, kein Delete).
create policy "scores_insert" on public.scores
  for insert to anon with check (true);
