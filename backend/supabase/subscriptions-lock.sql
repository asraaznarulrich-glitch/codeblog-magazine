-- Verrouillage base de données : bloque les inscriptions publiques dans newsletter_subscribers.
-- À exécuter dans le SQL Editor du projet Supabase (script idempotent).
-- Seul l'administrateur authentifié (app_metadata.role = 'admin') conserve l'accès.

alter table public.newsletter_subscribers enable row level security;

-- Suppression de la politique d'insertion publique (anon / authenticated non-admin).
drop policy if exists "Inscription publique newsletter" on public.newsletter_subscribers;

-- Politique stricte réservée exclusivement à l'administrateur du blog.
drop policy if exists "Gestion admin newsletter" on public.newsletter_subscribers;
create policy "Gestion admin newsletter"
  on public.newsletter_subscribers for all
  to authenticated
  using (public.is_blog_admin())
  with check (public.is_blog_admin());

-- Pour réouvrir plus tard les inscriptions publiques, réexécutez la politique d'insertion
-- présente dans backend/supabase/subscriptions.sql.
