-- Migration Codeblog Magazine : suivi anonymisé du temps de lecture.
-- À exécuter une seule fois dans le SQL Editor du projet Supabase.

create table if not exists public.article_reading_sessions (
  id uuid primary key default gen_random_uuid(),
  article_id uuid not null references public.articles(id) on delete cascade,
  session_id uuid not null,
  seconds_read smallint not null check (seconds_read between 1 and 30),
  created_at timestamptz not null default now()
);

create index if not exists idx_article_reading_sessions_article_created
  on public.article_reading_sessions (article_id, created_at desc);

alter table public.article_reading_sessions enable row level security;

drop policy if exists "Enregistrement public temps de lecture" on public.article_reading_sessions;
create policy "Enregistrement public temps de lecture"
  on public.article_reading_sessions for insert
  to anon, authenticated
  with check (
    seconds_read between 1 and 30
    and exists (
      select 1 from public.articles a
      where a.id = article_id and a.status = 'published'
    )
  );

drop policy if exists "Lecture admin statistiques temps" on public.article_reading_sessions;
create policy "Lecture admin statistiques temps"
  on public.article_reading_sessions for select
  to authenticated
  using (public.is_blog_admin());

create or replace function public.get_admin_article_reading_stats()
returns table (
  article_id uuid,
  total_seconds bigint,
  session_count bigint,
  last_read_at timestamptz
)
language sql
stable
security invoker
set search_path = ''
as $$
  select
    s.article_id,
    sum(s.seconds_read)::bigint,
    count(distinct s.session_id)::bigint,
    max(s.created_at)
  from public.article_reading_sessions s
  where public.is_blog_admin()
  group by s.article_id;
$$;

revoke all on function public.get_admin_article_reading_stats() from public, anon;
grant execute on function public.get_admin_article_reading_stats() to authenticated;
