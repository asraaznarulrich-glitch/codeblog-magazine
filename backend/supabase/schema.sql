-- Schéma SQL complet pour le projet Supabase externe de Codeblog Magazine
-- À exécuter dans le SQL Editor de votre tableau de bord Supabase.

create extension if not exists pgcrypto;

-- 1. Table des catégories
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text,
  created_at timestamptz not null default now()
);

-- 2. Table des articles
create table if not exists public.articles (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  excerpt text,
  content text not null default '',
  cover_url text,
  cover_alt text,
  author_name text not null default 'Aznar Ulrich',
  status text not null default 'draft' check (status in ('draft', 'published')),
  category_id uuid references public.categories(id) on delete set null,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_articles_status_published_at
  on public.articles (status, published_at desc);

create index if not exists idx_articles_category_id
  on public.articles (category_id);

-- Mise à jour automatique de updated_at
create or replace function public.set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists trg_articles_updated_at on public.articles;
create trigger trg_articles_updated_at
  before update on public.articles
  for each row execute function public.set_updated_at();

-- 3. Table des fichiers et pièces jointes (PDF, audio, vidéo, archives)
create table if not exists public.article_attachments (
  id uuid primary key default gen_random_uuid(),
  article_id uuid not null references public.articles(id) on delete cascade,
  title text not null,
  file_url text not null,
  file_type text not null check (file_type in ('pdf', 'audio', 'video', 'image', 'archive', 'other')),
  mime_type text,
  size_bytes bigint,
  created_at timestamptz not null default now()
);

create index if not exists idx_attachments_article_id
  on public.article_attachments (article_id, created_at asc);

-- 4. Table des avis écrits et vocaux par article (gmail jamais exposé publiquement)
create table if not exists public.article_reviews (
  id uuid primary key default gen_random_uuid(),
  article_id uuid not null references public.articles(id) on delete cascade,
  author_first_name text not null check (char_length(trim(author_first_name)) between 1 and 80),
  gmail text not null check (gmail ~* '^[a-z0-9._%+-]+@gmail\.com$'),
  rating smallint not null check (rating between 1 and 5),
  body text,
  audio_url text,
  audio_duration_seconds integer check (audio_duration_seconds is null or audio_duration_seconds between 10 and 300),
  author_reply text,
  replied_at timestamptz,
  created_at timestamptz not null default now(),
  constraint chk_review_body_or_audio check (
    (body is not null and char_length(trim(body)) > 0) or audio_url is not null
  )
);

create index if not exists idx_reviews_article_id
  on public.article_reviews (article_id, created_at desc);

-- Vue publique sécurisée sans l'adresse Gmail privée
create or replace view public.public_article_reviews as
  select
    id,
    article_id,
    author_first_name,
    rating,
    body,
    audio_url,
    audio_duration_seconds,
    author_reply,
    replied_at,
    created_at
  from public.article_reviews;

grant select on public.public_article_reviews to anon, authenticated;

-- 5. Sécurité Row Level Security (RLS)
alter table public.categories enable row level security;
alter table public.articles enable row level security;
alter table public.article_attachments enable row level security;
alter table public.article_reviews enable row level security;

-- Le rôle admin doit être défini dans app_metadata par un administrateur Supabase.
-- Les utilisateurs ordinaires ne peuvent donc pas s'accorder eux-mêmes les droits.
create or replace function public.is_blog_admin()
returns boolean
language sql
stable
as $$
  select coalesce((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin', false);
$$;

-- Lecture publique des catégories, articles publiés et pièces jointes publiées.
drop policy if exists "Lecture publique categories" on public.categories;
create policy "Lecture publique categories"
  on public.categories for select
  to anon, authenticated
  using (true);

drop policy if exists "Lecture publique articles publies" on public.articles;
create policy "Lecture publique articles publies"
  on public.articles for select
  to anon, authenticated
  using (status = 'published');

drop policy if exists "Lecture publique pieces jointes" on public.article_attachments;
create policy "Lecture publique pieces jointes"
  on public.article_attachments for select
  to anon, authenticated
  using (
    exists (
      select 1 from public.articles a
      where a.id = article_id and a.status = 'published'
    )
  );

-- Publication publique des avis; la colonne Gmail reste inaccessible publiquement.
drop policy if exists "Publication avis lecteur" on public.article_reviews;
create policy "Publication avis lecteur"
  on public.article_reviews for insert
  to anon, authenticated
  with check (
    exists (
      select 1 from public.articles a
      where a.id = article_id and a.status = 'published'
    )
  );

-- Administration réservée aux comptes dont app_metadata.role vaut "admin".
drop policy if exists "Gestion auteur categories" on public.categories;
create policy "Gestion auteur categories"
  on public.categories for all
  to authenticated
  using (public.is_blog_admin())
  with check (public.is_blog_admin());

drop policy if exists "Gestion auteur articles" on public.articles;
create policy "Gestion auteur articles"
  on public.articles for all
  to authenticated
  using (public.is_blog_admin())
  with check (public.is_blog_admin());

drop policy if exists "Gestion auteur pieces jointes" on public.article_attachments;
create policy "Gestion auteur pieces jointes"
  on public.article_attachments for all
  to authenticated
  using (public.is_blog_admin())
  with check (public.is_blog_admin());

drop policy if exists "Gestion auteur avis" on public.article_reviews;
create policy "Gestion auteur avis"
  on public.article_reviews for all
  to authenticated
  using (public.is_blog_admin())
  with check (public.is_blog_admin());

-- Suivi anonymisé du temps de lecture par article.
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
  on public.article_reading_sessions for insert to anon, authenticated
  with check (
    seconds_read between 1 and 30
    and exists (select 1 from public.articles a where a.id = article_id and a.status = 'published')
  );
drop policy if exists "Lecture admin statistiques temps" on public.article_reading_sessions;
create policy "Lecture admin statistiques temps"
  on public.article_reading_sessions for select to authenticated
  using (public.is_blog_admin());
create or replace function public.get_admin_article_reading_stats()
returns table (article_id uuid, total_seconds bigint, session_count bigint, last_read_at timestamptz)
language sql stable security invoker set search_path = ''
as $
  select s.article_id, sum(s.seconds_read)::bigint, count(distinct s.session_id)::bigint, max(s.created_at)
  from public.article_reading_sessions s
  where public.is_blog_admin()
  group by s.article_id;
$;
revoke all on function public.get_admin_article_reading_stats() from public, anon;
grant execute on function public.get_admin_article_reading_stats() to authenticated;

-- 7. Bucket de stockage public pour les médias, pièces jointes et avis vocaux
insert into storage.buckets (id, name, public)
values ('blog-media', 'blog-media', true)
on conflict (id) do nothing;

drop policy if exists "Lecture publique blog-media" on storage.objects;
create policy "Lecture publique blog-media"
  on storage.objects for select
  using (bucket_id = 'blog-media');

drop policy if exists "Upload auteur blog-media" on storage.objects;
create policy "Upload auteur blog-media"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'blog-media' and public.is_blog_admin());

drop policy if exists "Upload avis vocaux blog-media" on storage.objects;
create policy "Upload avis vocaux blog-media"
  on storage.objects for insert
  to anon, authenticated
  with check (bucket_id = 'blog-media' and name like 'reviews/%');

drop policy if exists "Suppression auteur blog-media" on storage.objects;
create policy "Suppression auteur blog-media"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'blog-media' and public.is_blog_admin());

-- 8. Table des abonnés et forfaits (voir aussi backend/supabase/subscriptions.sql)
create table if not exists public.newsletter_subscribers (
  id uuid primary key default gen_random_uuid(),
  first_name text check (first_name is null or char_length(trim(first_name)) <= 80),
  email text not null unique check (email ~* '^[^\s@]+@[^\s@]+\.[^\s@]{2,}$'),
  plan_id text not null default 'decouverte' check (plan_id in ('decouverte', 'lecteur', 'developpeur', 'pro', 'equipe')),
  billing_cycle text not null default 'monthly' check (billing_cycle in ('monthly', 'annual')),
  frequency text not null default 'weekly' check (frequency in ('instant', 'weekly', 'monthly')),
  topics text[] not null default '{}',
  consent_accepted boolean not null default true check (consent_accepted = true),
  status text not null default 'active' check (status in ('active', 'unsubscribed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_newsletter_subscribers_status_created
  on public.newsletter_subscribers (status, created_at desc);

create index if not exists idx_newsletter_subscribers_plan
  on public.newsletter_subscribers (plan_id, status);

drop trigger if exists trg_newsletter_subscribers_updated_at on public.newsletter_subscribers;
create trigger trg_newsletter_subscribers_updated_at
  before update on public.newsletter_subscribers
  for each row execute function public.set_updated_at();

alter table public.newsletter_subscribers enable row level security;

drop policy if exists "Inscription publique newsletter" on public.newsletter_subscribers;
create policy "Inscription publique newsletter"
  on public.newsletter_subscribers for insert
  to anon, authenticated
  with check (
    consent_accepted = true
    and status = 'active'
    and plan_id in ('decouverte', 'lecteur', 'developpeur', 'pro', 'equipe')
    and billing_cycle in ('monthly', 'annual')
    and frequency in ('instant', 'weekly', 'monthly')
  );

drop policy if exists "Gestion admin newsletter" on public.newsletter_subscribers;
create policy "Gestion admin newsletter"
  on public.newsletter_subscribers for all
  to authenticated
  using (public.is_blog_admin())
  with check (public.is_blog_admin());
