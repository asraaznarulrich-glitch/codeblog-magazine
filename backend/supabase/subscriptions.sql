-- Migration Codeblog Magazine : table des abonnés et forfaits d'abonnement.
-- À exécuter dans le SQL Editor du projet Supabase (script idempotent).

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

-- Mise à niveau automatique si la table existait déjà sans les colonnes de forfait.
alter table public.newsletter_subscribers
  add column if not exists plan_id text not null default 'decouverte';
alter table public.newsletter_subscribers
  add column if not exists billing_cycle text not null default 'monthly';

alter table public.newsletter_subscribers
  drop constraint if exists newsletter_subscribers_plan_id_check;
alter table public.newsletter_subscribers
  add constraint newsletter_subscribers_plan_id_check
  check (plan_id in ('decouverte', 'lecteur', 'developpeur', 'pro', 'equipe'));

alter table public.newsletter_subscribers
  drop constraint if exists newsletter_subscribers_billing_cycle_check;
alter table public.newsletter_subscribers
  add constraint newsletter_subscribers_billing_cycle_check
  check (billing_cycle in ('monthly', 'annual'));

create index if not exists idx_newsletter_subscribers_status_created
  on public.newsletter_subscribers (status, created_at desc);

create index if not exists idx_newsletter_subscribers_plan
  on public.newsletter_subscribers (plan_id, status);

drop trigger if exists trg_newsletter_subscribers_updated_at on public.newsletter_subscribers;
create trigger trg_newsletter_subscribers_updated_at
  before update on public.newsletter_subscribers
  for each row execute function public.set_updated_at();

alter table public.newsletter_subscribers enable row level security;

-- Inscription publique : aucun accès en lecture/modification/suppression pour les visiteurs.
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

-- Gestion réservée à l'administrateur du blog (app_metadata.role = 'admin').
drop policy if exists "Gestion admin newsletter" on public.newsletter_subscribers;
create policy "Gestion admin newsletter"
  on public.newsletter_subscribers for all
  to authenticated
  using (public.is_blog_admin())
  with check (public.is_blog_admin());
