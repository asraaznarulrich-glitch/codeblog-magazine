-- Schéma SQL pour le projet Supabase externe de Codeblog Magazine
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

-- 3. Sécurité Row Level Security (RLS)
alter table public.categories enable row level security;
alter table public.articles enable row level security;

-- Lecture publique des catégories et uniquement des articles publiés
drop policy if exists "Lecture publique categories" on public.categories;
create policy "Lecture publique categories"
  on public.categories for select
  using (true);

drop policy if exists "Lecture publique articles publies" on public.articles;
create policy "Lecture publique articles publies"
  on public.articles for select
  using (status = 'published');

-- Accès complet réservé à l'auteur authentifié via Supabase Auth
drop policy if exists "Gestion auteur categories" on public.categories;
create policy "Gestion auteur categories"
  on public.categories for all
  to authenticated
  using (true)
  with check (true);

drop policy if exists "Gestion auteur articles" on public.articles;
create policy "Gestion auteur articles"
  on public.articles for all
  to authenticated
  using (true)
  with check (true);

-- 4. Bucket de stockage public pour les médias du blog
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
  with check (bucket_id = 'blog-media');

drop policy if exists "Suppression auteur blog-media" on storage.objects;
create policy "Suppression auteur blog-media"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'blog-media');
