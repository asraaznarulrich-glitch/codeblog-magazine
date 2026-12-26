import type { Session } from "@supabase/supabase-js";
import { useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Check,
  CheckCircle2,
  Copy,
  Database,
  Eye,
  FileText,
  FolderPlus,
  ImagePlus,
  Link2,
  Lock,
  LogOut,
  Mail,
  MessageSquare,
  Paperclip,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Star,
  Trash2,
  Upload,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { z } from "zod";
import {
  addAttachmentUrl,
  checkSupabaseSchemaStatus,
  createAdminCategory,
  deleteAdminArticle,
  deleteAdminCategory,
  deleteAdminReview,
  deleteArticleAttachment,
  getAdminSession,
  listAdminArticles,
  listAdminArticleReadingStats,
  listAdminCategories,
  listAdminReviews,
  listArticleAttachments,
  onAdminAuthChange,
  replyAdminReview,
  saveAdminArticle,
  signInAdmin,
  signOutAdmin,
  uploadArticleAttachment,
  uploadBlogMedia,
  type AdminArticle,
  type ArticleReadingStat,
  type AdminReview,
  type ArticleStatus,
  type AttachmentFileType,
  type SchemaStatus,
} from "@backend/admin";
import {
  estimateReadingMinutes,
  formatDate,
  formatFileSize,
  slugify,
  type ArticleAttachment,
  type Category,
} from "@backend/articles";
import { sanitizeArticleHtml, sanitizeSafeUrl } from "@backend/sanitize";
import { SUBSCRIPTIONS_LOCKED } from "@backend/subscription-lock";
import {
  deleteAdminSubscriber,
  getPlanSummaryById,
  listAdminSubscribers,
  updateAdminSubscriberStatus,
  type NewsletterSubscriber,
  type SubscriptionStatus,
} from "@backend/subscriptions";
import { Page } from "@/components/blog/Layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { buildSeoHead, resolveOriginFromMatches } from "@/lib/seo";
import { buildAbsoluteUrl, SITE_NAME, SITE_OWNER } from "@/lib/site";

export const Route = createFileRoute("/admin")({
  validateSearch: z.object({
    tab: z.enum(["articles", "editor", "categories", "reviews", "subscribers"]).optional(),
  }),
  head: ({ matches }) =>
    buildSeoHead({
      title: "Espace auteur — Administration",
      description:
        "Espace d'administration éditoriale de Codeblog Magazine : rédaction, brouillons, médias et publication SEO.",
      path: "/admin",
      origin: resolveOriginFromMatches(matches),
      noindex: true,
    }),
  component: AdminPage,
});

type AdminTab = "articles" | "editor" | "categories" | "reviews" | "subscribers";
type StatusFilter = "all" | "published" | "draft";

type EditorFormState = {
  id?: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  cover_url: string;
  cover_alt: string;
  author_name: string;
  status: ArticleStatus;
  category_id: string;
  published_at: string | null;
};

function formatReadingDuration(totalSeconds: number): string {
  const seconds = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const remainder = seconds % 60;
  if (hours > 0) return `${hours} h ${minutes} min`;
  if (minutes > 0) return `${minutes} min ${remainder} s`;
  return `${remainder} s`;
}

function createEmptyEditor(): EditorFormState {
  return {
    title: "",
    slug: "",
    excerpt: "",
    content: "<p>Rédigez votre article ici...</p>",
    cover_url: "",
    cover_alt: "",
    author_name: SITE_OWNER,
    status: "draft",
    category_id: "",
    published_at: null,
  };
}

function toEditorState(article: AdminArticle): EditorFormState {
  return {
    id: article.id,
    title: article.title,
    slug: article.slug,
    excerpt: article.excerpt ?? "",
    content: article.content ?? "",
    cover_url: article.cover_url ?? "",
    cover_alt: article.cover_alt ?? "",
    author_name: article.author_name?.trim() || SITE_OWNER,
    status: article.status === "published" ? "published" : "draft",
    category_id: article.category_id ?? "",
    published_at: article.published_at ?? null,
  };
}

const SETUP_SQL_SNIPPET = `-- Schéma complet Codeblog Magazine (backend/supabase/schema.sql)
create extension if not exists pgcrypto;

create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text,
  created_at timestamptz not null default now()
);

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

create table if not exists public.article_reviews (
  id uuid primary key default gen_random_uuid(),
  article_id uuid not null references public.articles(id) on delete cascade,
  author_first_name text not null check (char_length(trim(author_first_name)) between 1 and 80),
  gmail text not null check (gmail ~* '^[a-z0-9._%+-]+@gmail\\.com$'),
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

create or replace view public.public_article_reviews as
  select id, article_id, author_first_name, rating, body, audio_url,
         audio_duration_seconds, author_reply, replied_at, created_at
  from public.article_reviews;

grant select on public.public_article_reviews to anon, authenticated;

alter table public.categories enable row level security;
alter table public.articles enable row level security;
alter table public.article_attachments enable row level security;
alter table public.article_reviews enable row level security;

create or replace function public.is_blog_admin()
returns boolean
language sql
stable
security invoker
set search_path = ''
as $
  select coalesce((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin', false);
$;

grant execute on function public.is_blog_admin() to authenticated;

drop policy if exists "Lecture publique categories" on public.categories;
create policy "Lecture publique categories" on public.categories for select using (true);

drop policy if exists "Lecture publique articles publies" on public.articles;
create policy "Lecture publique articles publies" on public.articles for select using (status = 'published');

drop policy if exists "Lecture publique pieces jointes" on public.article_attachments;
create policy "Lecture publique pieces jointes" on public.article_attachments for select
  using (exists (select 1 from public.articles a where a.id = article_id and a.status = 'published'));

drop policy if exists "Publication avis lecteur" on public.article_reviews;
create policy "Publication avis lecteur" on public.article_reviews for insert to anon, authenticated
  with check (exists (select 1 from public.articles a where a.id = article_id and a.status = 'published'));

drop policy if exists "Gestion auteur categories" on public.categories;
create policy "Gestion auteur categories" on public.categories for all to authenticated using (public.is_blog_admin()) with check (public.is_blog_admin());

drop policy if exists "Gestion auteur articles" on public.articles;
create policy "Gestion auteur articles" on public.articles for all to authenticated using (public.is_blog_admin()) with check (public.is_blog_admin());

drop policy if exists "Gestion auteur pieces jointes" on public.article_attachments;
create policy "Gestion auteur pieces jointes" on public.article_attachments for all to authenticated using (public.is_blog_admin()) with check (public.is_blog_admin());

drop policy if exists "Gestion auteur avis" on public.article_reviews;
create policy "Gestion auteur avis" on public.article_reviews for all to authenticated using (public.is_blog_admin()) with check (public.is_blog_admin());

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

insert into storage.buckets (id, name, public) values ('blog-media', 'blog-media', true) on conflict (id) do nothing;

drop policy if exists "Lecture publique blog-media" on storage.objects;
create policy "Lecture publique blog-media" on storage.objects for select using (bucket_id = 'blog-media' and public.is_blog_admin());

drop policy if exists "Upload auteur blog-media" on storage.objects;
create policy "Upload auteur blog-media" on storage.objects for insert to authenticated with check (bucket_id = 'blog-media' and public.is_blog_admin());

drop policy if exists "Upload avis vocaux blog-media" on storage.objects;
create policy "Upload avis vocaux blog-media" on storage.objects for insert to anon, authenticated
  with check (bucket_id = 'blog-media' and name like 'reviews/%');

drop policy if exists "Suppression auteur blog-media" on storage.objects;
create policy "Suppression auteur blog-media" on storage.objects for delete to authenticated using (bucket_id = 'blog-media');`;

function AdminPage() {
  const { tab: searchTab } = Route.useSearch();
  const queryClient = useQueryClient();
  const [session, setSession] = useState<Session | null>(null);
  const [authChecked, setAuthChecked] = useState(false);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState<string | null>(null);
  const [signingIn, setSigningIn] = useState(false);

  const [schemaStatus, setSchemaStatus] = useState<SchemaStatus>({
    ready: true,
    missingTables: false,
  });
  const [showSqlHelp, setShowSqlHelp] = useState(false);
  const [copiedSql, setCopiedSql] = useState(false);

  const [articles, setArticles] = useState<AdminArticle[]>([]);
  const [readingStats, setReadingStats] = useState<Record<string, ArticleReadingStat>>({});
  const [categories, setCategories] = useState<Category[]>([]);
  const [reviews, setReviews] = useState<AdminReview[]>([]);
  const [subscribers, setSubscribers] = useState<NewsletterSubscriber[]>([]);
  const [subscriberSegment, setSubscriberSegment] = useState<"paid" | "free">("paid");
  const [subscribersMissingTable, setSubscribersMissingTable] = useState(false);
  const [updatingSubscriberId, setUpdatingSubscriberId] = useState<string | null>(null);
  const [copiedSubscribers, setCopiedSubscribers] = useState(false);
  const [loadingData, setLoadingData] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(
    null,
  );

  const [activeTab, setActiveTab] = useState<AdminTab>(searchTab ?? "articles");
  useEffect(() => {
    if (searchTab) {
      setActiveTab(searchTab);
    }
  }, [searchTab]);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [confirmDeleteCatId, setConfirmDeleteCatId] = useState<string | null>(null);
  const [confirmDeleteReviewId, setConfirmDeleteReviewId] = useState<string | null>(null);
  const [confirmDeleteSubscriberId, setConfirmDeleteSubscriberId] = useState<string | null>(null);

  const [form, setForm] = useState<EditorFormState>(createEmptyEditor);
  const [slugTouched, setSlugTouched] = useState(false);
  const [editorMode, setEditorMode] = useState<"write" | "preview">("write");
  const [savingArticle, setSavingArticle] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);

  const [attachments, setAttachments] = useState<ArticleAttachment[]>([]);
  const [uploadingAttachment, setUploadingAttachment] = useState(false);
  const [attachmentTitle, setAttachmentTitle] = useState("");
  const [attachmentUrl, setAttachmentUrl] = useState("");
  const [attachmentType, setAttachmentType] = useState<AttachmentFileType>("pdf");
  const [addingAttachmentUrl, setAddingAttachmentUrl] = useState(false);

  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [savingReplyId, setSavingReplyId] = useState<string | null>(null);

  const [newCategoryName, setNewCategoryName] = useState("");
  const [newCategorySlug, setNewCategorySlug] = useState("");
  const [creatingCategory, setCreatingCategory] = useState(false);

  const contentTextareaRef = useRef<HTMLTextAreaElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const attachmentInputRef = useRef<HTMLInputElement | null>(null);

  const loadWorkspaceData = useCallback(async () => {
    setLoadingData(true);
    const schema = await checkSupabaseSchemaStatus();
    setSchemaStatus(schema);

    if (!schema.missingTables) {
      const [articlesRes, categoriesRes, reviewsRes, readingStatsRes, subscribersRes] =
        await Promise.all([
          listAdminArticles(),
          listAdminCategories(),
          listAdminReviews(),
          listAdminArticleReadingStats(),
          listAdminSubscribers(),
        ]);
      if (!readingStatsRes.error) {
        setReadingStats(
          Object.fromEntries(readingStatsRes.stats.map((stat) => [stat.article_id, stat])),
        );
      }
      if (articlesRes.error) {
        setFeedback({ type: "error", text: articlesRes.error });
      } else {
        setArticles(articlesRes.articles);
      }
      if (!categoriesRes.error) {
        setCategories(categoriesRes.categories);
      }
      if (!reviewsRes.error) {
        setReviews(reviewsRes.reviews);
        setReplyDrafts((prev) => {
          const next = { ...prev };
          for (const rev of reviewsRes.reviews) {
            if (next[rev.id] === undefined) {
              next[rev.id] = rev.author_reply ?? "";
            }
          }
          return next;
        });
      }
      setSubscribersMissingTable(subscribersRes.missingTable);
      if (!subscribersRes.error) {
        setSubscribers(subscribersRes.subscribers);
      } else if (subscribersRes.missingTable) {
        setSubscribers([]);
      }
    } else {
      setArticles([]);
      setCategories([]);
      setReviews([]);
      setSubscribers([]);
      setSubscribersMissingTable(false);
      setReadingStats({});
    }
    setLoadingData(false);
  }, []);

  useEffect(() => {
    let mounted = true;
    void getAdminSession().then((currentSession) => {
      if (!mounted) return;
      setSession(currentSession);
      setAuthChecked(true);
      if (currentSession) {
        void loadWorkspaceData();
      }
    });

    const unsubscribe = onAdminAuthChange((nextSession) => {
      if (!mounted) return;
      setSession(nextSession);
      setAuthChecked(true);
      if (nextSession) {
        void loadWorkspaceData();
      }
    });

    return () => {
      mounted = false;
      unsubscribe();
    };
  }, [loadWorkspaceData]);

  async function handleLogin(e: FormEvent) {
    e.preventDefault();
    setAuthError(null);
    setSigningIn(true);
    const { error } = await signInAdmin(email, password);
    setSigningIn(false);
    if (error) {
      setAuthError(error);
      return;
    }
    setPassword("");
  }

  async function handleLogout() {
    await signOutAdmin();
    setArticles([]);
    setCategories([]);
    setReviews([]);
    setSubscribers([]);
    setSubscribersMissingTable(false);
    setReadingStats({});
    setAttachments([]);
    setFeedback(null);
  }

  function startNewArticle() {
    setForm(createEmptyEditor());
    setAttachments([]);
    setSlugTouched(false);
    setEditorMode("write");
    setFeedback(null);
    setActiveTab("editor");
  }

  function openArticleInEditor(article: AdminArticle) {
    setForm(toEditorState(article));
    setSlugTouched(true);
    setEditorMode("write");
    setFeedback(null);
    setActiveTab("editor");
    void listArticleAttachments(article.id).then((res) => {
      if (!res.error) {
        setAttachments(res.attachments);
      }
    });
  }

  async function invalidatePublicQueries() {
    await queryClient.invalidateQueries({ queryKey: ["articles"] });
    await queryClient.invalidateQueries({ queryKey: ["article"] });
    await queryClient.invalidateQueries({ queryKey: ["categories"] });
    await queryClient.invalidateQueries({ queryKey: ["category-articles"] });
    await queryClient.invalidateQueries({ queryKey: ["search"] });
    await queryClient.invalidateQueries({ queryKey: ["article-attachments"] });
    await queryClient.invalidateQueries({ queryKey: ["article-reviews"] });
  }

  async function handleCopySql() {
    try {
      await navigator.clipboard.writeText(SETUP_SQL_SNIPPET);
      setCopiedSql(true);
      setTimeout(() => setCopiedSql(false), 2500);
    } catch {
      setShowSqlHelp(true);
      setFeedback({
        type: "error",
        text: "Copie automatique bloquée : sélectionnez le SQL affiché ci-dessous.",
      });
    }
  }

  async function handleSaveArticle(targetStatus?: ArticleStatus) {
    setFeedback(null);
    setSavingArticle(true);
    const nextStatus = targetStatus ?? form.status;

    const { article, error } = await saveAdminArticle({
      ...(form.id ? { id: form.id } : {}),
      title: form.title,
      slug: form.slug || form.title,
      excerpt: form.excerpt,
      content: form.content,
      cover_url: form.cover_url,
      cover_alt: form.cover_alt,
      author_name: form.author_name,
      status: nextStatus,
      category_id: form.category_id || null,
      published_at: form.published_at,
    });

    setSavingArticle(false);

    if (error || !article) {
      setFeedback({ type: "error", text: error ?? "Impossible d'enregistrer l'article." });
      return;
    }

    setForm((prev) => ({
      ...prev,
      id: article.id,
      slug: article.slug,
      status: article.status,
      published_at: article.published_at,
    }));
    setSlugTouched(true);
    const attRes = await listArticleAttachments(article.id);
    if (!attRes.error) {
      setAttachments(attRes.attachments);
    }
    setFeedback({
      type: "success",
      text:
        article.status === "published"
          ? `Article « ${article.title} » publié et ajouté au sitemap & RSS.`
          : `Brouillon « ${article.title} » enregistré.`,
    });
    await loadWorkspaceData();
    await invalidatePublicQueries();
  }

  async function handleToggleStatus(article: AdminArticle) {
    setFeedback(null);
    const nextStatus: ArticleStatus = article.status === "published" ? "draft" : "published";
    const { error } = await saveAdminArticle({
      id: article.id,
      title: article.title,
      slug: article.slug,
      excerpt: article.excerpt ?? "",
      content: article.content ?? "",
      cover_url: article.cover_url ?? "",
      cover_alt: article.cover_alt ?? "",
      author_name: article.author_name ?? SITE_OWNER,
      status: nextStatus,
      category_id: article.category_id,
      published_at: article.published_at,
    });

    if (error) {
      setFeedback({ type: "error", text: error });
      return;
    }
    setFeedback({
      type: "success",
      text:
        nextStatus === "published"
          ? `« ${article.title} » est maintenant publié.`
          : `« ${article.title} » a été repassé en brouillon.`,
    });
    await loadWorkspaceData();
    await invalidatePublicQueries();
  }

  async function handleDeleteArticle(id: string) {
    setFeedback(null);
    const { error } = await deleteAdminArticle(id);
    setConfirmDeleteId(null);
    if (error) {
      setFeedback({ type: "error", text: error });
      return;
    }
    if (form.id === id) {
      setForm(createEmptyEditor());
      setSlugTouched(false);
    }
    setFeedback({ type: "success", text: "Article supprimé." });
    await loadWorkspaceData();
    await invalidatePublicQueries();
  }

  async function handleCoverFileChange(file: File | undefined) {
    if (!file) return;
    setFeedback(null);
    setUploadingCover(true);
    const { url, error } = await uploadBlogMedia(file);
    setUploadingCover(false);
    if (error || !url) {
      setFeedback({ type: "error", text: error ?? "Échec du téléversement." });
      return;
    }
    setForm((prev) => ({
      ...prev,
      cover_url: url,
      cover_alt: prev.cover_alt || prev.title || file.name.replace(/\.[^.]+$/, ""),
    }));
    setFeedback({ type: "success", text: "Image téléversée vers le stockage Supabase." });
  }

  async function handleCreateCategory(e: FormEvent) {
    e.preventDefault();
    setFeedback(null);
    setCreatingCategory(true);
    const { category, error } = await createAdminCategory(newCategoryName, newCategorySlug);
    setCreatingCategory(false);
    if (error || !category) {
      setFeedback({ type: "error", text: error ?? "Impossible de créer la catégorie." });
      return;
    }
    setNewCategoryName("");
    setNewCategorySlug("");
    setFeedback({ type: "success", text: `Catégorie « ${category.name} » créée.` });
    await loadWorkspaceData();
    await invalidatePublicQueries();
  }

  async function handleDeleteCategory(id: string) {
    setFeedback(null);
    const { error } = await deleteAdminCategory(id);
    setConfirmDeleteCatId(null);
    if (error) {
      setFeedback({ type: "error", text: error });
      return;
    }
    setFeedback({ type: "success", text: "Catégorie supprimée." });
    await loadWorkspaceData();
    await invalidatePublicQueries();
  }

  async function handleUploadAttachment(file: File | undefined) {
    if (!file || !form.id) return;
    setFeedback(null);
    setUploadingAttachment(true);
    const { attachment, error } = await uploadArticleAttachment(
      form.id,
      file,
      attachmentTitle.trim() || undefined,
    );
    setUploadingAttachment(false);
    if (error || !attachment) {
      setFeedback({ type: "error", text: error ?? "Échec du téléversement du fichier." });
      return;
    }
    setAttachments((prev) => [...prev, attachment]);
    setAttachmentTitle("");
    setFeedback({ type: "success", text: `Fichier « ${attachment.title} » ajouté à l'article.` });
    await invalidatePublicQueries();
  }

  async function handleAddAttachmentByUrl(e: FormEvent) {
    e.preventDefault();
    if (!form.id) return;
    setFeedback(null);
    setAddingAttachmentUrl(true);
    const { attachment, error } = await addAttachmentUrl(
      form.id,
      attachmentTitle,
      attachmentUrl,
      attachmentType,
    );
    setAddingAttachmentUrl(false);
    if (error || !attachment) {
      setFeedback({ type: "error", text: error ?? "Impossible d'ajouter ce lien de fichier." });
      return;
    }
    setAttachments((prev) => [...prev, attachment]);
    setAttachmentTitle("");
    setAttachmentUrl("");
    setFeedback({ type: "success", text: `Ressource « ${attachment.title} » ajoutée.` });
    await invalidatePublicQueries();
  }

  async function handleDeleteAttachment(id: string) {
    setFeedback(null);
    const { error } = await deleteArticleAttachment(id);
    if (error) {
      setFeedback({ type: "error", text: error });
      return;
    }
    setAttachments((prev) => prev.filter((item) => item.id !== id));
    setFeedback({ type: "success", text: "Pièce jointe supprimée." });
    await invalidatePublicQueries();
  }

  async function handleSaveReply(reviewId: string) {
    setFeedback(null);
    setSavingReplyId(reviewId);
    const draft = replyDrafts[reviewId] ?? "";
    const { error } = await replyAdminReview(reviewId, draft);
    setSavingReplyId(null);
    if (error) {
      setFeedback({ type: "error", text: error });
      return;
    }
    setFeedback({
      type: "success",
      text: draft.trim() ? "Réponse publiée sous l'avis." : "Réponse retirée.",
    });
    await loadWorkspaceData();
    await invalidatePublicQueries();
  }

  async function handleDeleteReview(reviewId: string) {
    setFeedback(null);
    const { error } = await deleteAdminReview(reviewId);
    setConfirmDeleteReviewId(null);
    if (error) {
      setFeedback({ type: "error", text: error });
      return;
    }
    setReviews((prev) => prev.filter((r) => r.id !== reviewId));
    setFeedback({ type: "success", text: "Avis supprimé." });
    await invalidatePublicQueries();
  }

  async function handleToggleSubscriberStatus(
    subscriber: NewsletterSubscriber,
    nextStatus: SubscriptionStatus,
  ) {
    setUpdatingSubscriberId(subscriber.id);
    const { error } = await updateAdminSubscriberStatus(subscriber.id, nextStatus);
    setUpdatingSubscriberId(null);
    if (error) {
      setFeedback({ type: "error", text: error });
      return;
    }
    setSubscribers((prev) =>
      prev.map((item) => (item.id === subscriber.id ? { ...item, status: nextStatus } : item)),
    );
    setFeedback({
      type: "success",
      text:
        nextStatus === "active"
          ? `Abonnement réactivé pour ${subscriber.email}.`
          : `Abonnement désactivé pour ${subscriber.email}.`,
    });
  }

  async function handleDeleteSubscriber(id: string) {
    const { error } = await deleteAdminSubscriber(id);
    if (error) {
      setFeedback({ type: "error", text: error });
      return;
    }
    setConfirmDeleteSubscriberId(null);
    setSubscribers((prev) => prev.filter((item) => item.id !== id));
    setFeedback({ type: "success", text: "Abonné supprimé définitivement." });
  }

  async function handleCopyActiveSubscriberEmails() {
    const activeEmails = subscribers
      .filter((item) => {
        const isPaid = getPlanSummaryById(item.plan_id).isPaid;
        return item.status === "active" && (subscriberSegment === "paid" ? isPaid : !isPaid);
      })
      .map((item) => item.email);
    if (activeEmails.length === 0) return;
    try {
      await navigator.clipboard.writeText(activeEmails.join(", "));
      setCopiedSubscribers(true);
      window.setTimeout(() => setCopiedSubscribers(false), 2500);
      setFeedback({
        type: "success",
        text: `${activeEmails.length} adresse${activeEmails.length > 1 ? "s" : ""} active${activeEmails.length > 1 ? "s" : ""} copiée${activeEmails.length > 1 ? "s" : ""}.`,
      });
    } catch {
      setFeedback({ type: "error", text: "Impossible de copier automatiquement les adresses." });
    }
  }

  function insertSnippet(snippet: string) {
    const textarea = contentTextareaRef.current;
    if (!textarea) {
      setForm((prev) => ({ ...prev, content: `${prev.content}\n${snippet}` }));
      return;
    }
    const start = textarea.selectionStart ?? form.content.length;
    const end = textarea.selectionEnd ?? form.content.length;
    const nextContent =
      form.content.slice(0, start) +
      (start > 0 && form.content[start - 1] !== "\n" ? "\n" : "") +
      snippet +
      form.content.slice(end);
    setForm((prev) => ({ ...prev, content: nextContent }));
    requestAnimationFrame(() => {
      textarea.focus();
    });
  }

  const publishedCount = useMemo(
    () => articles.filter((a) => a.status === "published").length,
    [articles],
  );
  const draftCount = articles.length - publishedCount;

  const filteredArticles = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return articles.filter((a) => {
      if (statusFilter !== "all" && a.status !== statusFilter) return false;
      if (!q) return true;
      return (
        a.title.toLowerCase().includes(q) ||
        a.slug.toLowerCase().includes(q) ||
        (a.category?.name ?? "").toLowerCase().includes(q)
      );
    });
  }, [articles, searchTerm, statusFilter]);

  const effectiveSlug = slugify(form.slug || form.title) || "mon-article";
  const seoTitleText = `${form.title.trim() || "Titre de votre article"} — ${SITE_NAME}`;
  const seoDescText =
    form.excerpt.trim() ||
    "Rédigez un extrait clair entre 120 et 160 caractères pour optimiser l'affichage dans Google et Bing.";
  const originPreview =
    typeof window !== "undefined" ? window.location.origin : "https://codeblog-magazine.example";
  const seoCanonicalPreview = buildAbsoluteUrl(
    originPreview,
    `/article/${encodeURIComponent(effectiveSlug)}`,
  );
  const safeCoverPreview = sanitizeSafeUrl(form.cover_url);
  const sanitizedPreviewHtml = useMemo(() => sanitizeArticleHtml(form.content), [form.content]);
  const readingMinutesPreview = estimateReadingMinutes(form.content);

  if (!authChecked) {
    return (
      <Page>
        <div className="mx-auto max-w-md border border-border p-10 text-center">
          <p className="text-sm text-muted-foreground">Vérification de la session auteur...</p>
        </div>
      </Page>
    );
  }

  if (!session) {
    return (
      <Page>
        <div className="mx-auto max-w-md border border-border bg-background p-5 sm:p-10">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">
            Rédaction Codeblog
          </p>
          <h1 className="mt-2 font-serif text-3xl text-foreground sm:text-4xl">Espace auteur</h1>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            Connectez-vous avec votre compte Supabase Auth pour rédiger, gérer les brouillons et
            publier les articles du magazine.
          </p>

          <form onSubmit={handleLogin} className="mt-8 space-y-5">
            <div className="space-y-2">
              <Label htmlFor="admin-email">Adresse e-mail auteur</Label>
              <Input
                id="admin-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="auteur@codeblog.fr"
                className="rounded-none"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="admin-password">Mot de passe</Label>
              <Input
                id="admin-password"
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="rounded-none"
              />
            </div>

            {authError && (
              <div
                role="alert"
                className="border border-destructive/40 bg-destructive/5 px-4 py-3 text-sm text-destructive"
              >
                {authError}
              </div>
            )}

            <Button type="submit" disabled={signingIn} className="w-full rounded-none">
              {signingIn ? "Connexion en cours..." : "Se connecter à la rédaction"}
            </Button>
          </form>

          <p className="mt-6 border-t border-border pt-4 text-xs text-muted-foreground">
            Espace privé réservé à l'administration éditoriale. L'accès est protégé et cette page
            n'est pas référencée publiquement.
          </p>
        </div>
      </Page>
    );
  }

  return (
    <Page>
      <div className="flex flex-col gap-6 border-b border-border pb-6 sm:pb-8 md:flex-row md:items-end md:justify-between">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">
            Administration éditoriale
          </p>
          <h1 className="mt-2 font-serif text-3xl text-foreground sm:text-5xl">
            Studio de publication
          </h1>
          <p className="mt-2 text-sm text-muted-foreground break-all">
            Connecté en tant que{" "}
            <strong className="font-medium text-foreground">{session.user.email}</strong>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 border border-border px-3.5 py-2 text-xs tabular-nums sm:gap-5 sm:px-4">
            <span>
              <strong className="text-foreground">{publishedCount}</strong>{" "}
              <span className="text-muted-foreground">publiés</span>
            </span>
            <span className="text-border">|</span>
            <span>
              <strong className="text-foreground">{draftCount}</strong>{" "}
              <span className="text-muted-foreground">brouillons</span>
            </span>
            <span className="text-border">|</span>
            <span>
              <strong className="text-foreground">{categories.length}</strong>{" "}
              <span className="text-muted-foreground">catégories</span>
            </span>
          </div>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => void loadWorkspaceData()}
            disabled={loadingData}
            className="rounded-none"
          >
            <RefreshCw aria-hidden="true" className={loadingData ? "animate-spin" : ""} />
            Actualiser
          </Button>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => void handleLogout()}
            className="rounded-none"
          >
            <LogOut aria-hidden="true" />
            Déconnexion
          </Button>
        </div>
      </div>

      {schemaStatus.missingTables && (
        <div
          role="region"
          aria-label="Configuration de la base Supabase"
          className="mt-8 border border-primary/40 bg-accent p-6"
        >
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex gap-3">
              <Database aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
              <div>
                <h2 className="font-serif text-xl text-foreground">
                  Initialisation requise sur votre projet Supabase
                </h2>
                <p className="mt-1 text-sm text-foreground/80">
                  {schemaStatus.message} Exécutez le fichier{" "}
                  <code className="bg-background px-1.5 py-0.5 text-xs">
                    backend/supabase/schema.sql
                  </code>{" "}
                  dans le SQL Editor de Supabase pour activer les tables, le stockage média et les
                  règles RLS.
                </p>
              </div>
            </div>
            <div className="flex shrink-0 flex-wrap gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => void handleCopySql()}
                className="rounded-none bg-background"
              >
                {copiedSql ? (
                  <>
                    <Check aria-hidden="true" className="text-primary" />
                    Copié !
                  </>
                ) : (
                  <>
                    <Copy aria-hidden="true" />
                    Copier le script SQL
                  </>
                )}
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setShowSqlHelp((v) => !v)}
                className="rounded-none bg-background"
              >
                {showSqlHelp ? "Masquer le SQL" : "Afficher le SQL"}
              </Button>
              <Button
                type="button"
                size="sm"
                onClick={() => void loadWorkspaceData()}
                className="rounded-none"
              >
                Revérifier
              </Button>
            </div>
          </div>
          {showSqlHelp && (
            <pre className="mt-4 max-h-64 max-w-full overflow-auto border border-border bg-background p-4 text-xs leading-relaxed text-foreground">
              {SETUP_SQL_SNIPPET}
            </pre>
          )}
        </div>
      )}

      {feedback && (
        <div
          role="status"
          className={`mt-6 flex items-center justify-between gap-3 border px-4 py-3 text-sm ${
            feedback.type === "success"
              ? "border-primary/40 bg-accent text-foreground"
              : "border-destructive/40 bg-destructive/5 text-destructive"
          }`}
        >
          <div className="flex min-w-0 items-center gap-2">
            {feedback.type === "success" && (
              <CheckCircle2 aria-hidden="true" className="h-4 w-4 shrink-0 text-primary" />
            )}
            <span className="break-words">{feedback.text}</span>
          </div>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="shrink-0 text-xs underline opacity-75 hover:opacity-100"
          >
            Fermer
          </button>
        </div>
      )}

      <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-b border-border">
        <div
          role="tablist"
          aria-label="Sections d'administration"
          className="flex min-w-0 max-w-full gap-1 overflow-x-auto"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "articles"}
            onClick={() => setActiveTab("articles")}
            className={`inline-flex shrink-0 items-center gap-2 border-b-2 px-3 py-3 text-sm font-medium whitespace-nowrap transition-colors sm:px-4 ${
              activeTab === "articles"
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            <FileText aria-hidden="true" className="h-4 w-4" />
            Articles ({articles.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "editor"}
            onClick={() => setActiveTab("editor")}
            className={`inline-flex shrink-0 items-center gap-2 border-b-2 px-3 py-3 text-sm font-medium whitespace-nowrap transition-colors sm:px-4 ${
              activeTab === "editor"
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            <Pencil aria-hidden="true" className="h-4 w-4" />
            {form.id ? "Modifier l'article" : "Rédiger un article"}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "categories"}
            onClick={() => setActiveTab("categories")}
            className={`inline-flex shrink-0 items-center gap-2 border-b-2 px-3 py-3 text-sm font-medium whitespace-nowrap transition-colors sm:px-4 ${
              activeTab === "categories"
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            <FolderPlus aria-hidden="true" className="h-4 w-4" />
            Catégories ({categories.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "reviews"}
            onClick={() => setActiveTab("reviews")}
            className={`inline-flex shrink-0 items-center gap-2 border-b-2 px-3 py-3 text-sm font-medium whitespace-nowrap transition-colors sm:px-4 ${
              activeTab === "reviews"
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            <MessageSquare aria-hidden="true" className="h-4 w-4" />
            Avis ({reviews.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "subscribers"}
            onClick={() => setActiveTab("subscribers")}
            className={`inline-flex shrink-0 items-center gap-2 border-b-2 px-3 py-3 text-sm font-medium whitespace-nowrap transition-colors sm:px-4 ${
              activeTab === "subscribers"
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            <Mail aria-hidden="true" className="h-4 w-4" />
            Abonnés ({subscribers.filter((s) => s.status === "active").length})
          </button>
        </div>

        <Button type="button" size="sm" onClick={startNewArticle} className="mb-2 rounded-none">
          <Plus aria-hidden="true" />
          Nouvel article
        </Button>
      </div>

      {activeTab === "articles" && (
        <section className="mt-8" aria-label="Liste des articles">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap border border-border">
              {(
                [
                  { id: "all", label: `Tous (${articles.length})` },
                  { id: "published", label: `Publiés (${publishedCount})` },
                  { id: "draft", label: `Brouillons (${draftCount})` },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setStatusFilter(item.id)}
                  className={`px-3.5 py-2 text-xs font-medium transition-colors ${
                    statusFilter === item.id
                      ? "bg-primary text-primary-foreground"
                      : "bg-background text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <div className="relative w-full sm:w-72">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground"
              />
              <Input
                type="search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Filtrer par titre ou slug..."
                className="rounded-none pl-9"
              />
            </div>
          </div>

          {filteredArticles.length === 0 ? (
            <div className="mt-8 border border-dashed border-border p-12 text-center">
              <p className="font-serif text-2xl text-foreground">Aucun article trouvé</p>
              <p className="mt-2 text-sm text-muted-foreground">
                {articles.length === 0
                  ? "Commencez par rédiger votre premier article éditorial."
                  : "Aucun article ne correspond à votre filtre actuel."}
              </p>
              <Button type="button" onClick={startNewArticle} className="mt-6 rounded-none">
                <Plus aria-hidden="true" />
                Créer un article
              </Button>
            </div>
          ) : (
            <div className="mt-6 divide-y divide-border border border-border">
              {filteredArticles.map((article) => (
                <article
                  key={article.id}
                  className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span
                        className={`inline-block border px-2 py-0.5 font-semibold uppercase tracking-wider ${
                          article.status === "published"
                            ? "border-primary/40 bg-accent text-primary"
                            : "border-border bg-muted text-muted-foreground"
                        }`}
                      >
                        {article.status === "published" ? "Publié" : "Brouillon"}
                      </span>
                      {article.category && (
                        <span className="text-muted-foreground">· {article.category.name}</span>
                      )}
                      {article.published_at && (
                        <span className="text-muted-foreground">
                          · {formatDate(article.published_at)}
                        </span>
                      )}
                      <span className="text-muted-foreground">
                        · {estimateReadingMinutes(article.content)} min
                      </span>
                    </div>
                    <h2 className="mt-2 truncate font-serif text-xl text-foreground">
                      {article.title}
                    </h2>
                    <p className="mt-0.5 truncate text-xs text-muted-foreground">
                      /article/{article.slug}
                    </p>
                    <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                      <span className="inline-flex items-center gap-1">
                        <Eye aria-hidden="true" className="h-3.5 w-3.5" />
                        Temps de lecture réel :{" "}
                        {formatReadingDuration(readingStats[article.id]?.total_seconds ?? 0)}
                      </span>
                      <span>{readingStats[article.id]?.session_count ?? 0} session(s)</span>
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => openArticleInEditor(article)}
                      className="rounded-none"
                    >
                      <Pencil aria-hidden="true" />
                      Modifier
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => void handleToggleStatus(article)}
                      className="rounded-none"
                    >
                      {article.status === "published" ? "Dépublier" : "Publier"}
                    </Button>
                    {article.status === "published" && (
                      <Link
                        to="/article/$slug"
                        params={{ slug: article.slug }}
                        className="inline-flex h-8 items-center gap-1.5 border border-border px-3 text-xs font-medium hover:border-primary hover:text-primary"
                      >
                        <Eye aria-hidden="true" className="h-3.5 w-3.5" />
                        Voir
                      </Link>
                    )}

                    {confirmDeleteId === article.id ? (
                      <div className="flex items-center gap-1">
                        <Button
                          type="button"
                          variant="destructive"
                          size="sm"
                          onClick={() => void handleDeleteArticle(article.id)}
                          className="rounded-none"
                        >
                          Confirmer
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => setConfirmDeleteId(null)}
                          className="rounded-none"
                        >
                          Annuler
                        </Button>
                      </div>
                    ) : (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => setConfirmDeleteId(article.id)}
                        aria-label={`Supprimer ${article.title}`}
                        className="rounded-none text-destructive hover:bg-destructive/10 hover:text-destructive"
                      >
                        <Trash2 aria-hidden="true" />
                      </Button>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      )}

      {activeTab === "editor" && (
        <section
          className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-10"
          aria-label="Éditeur d'article"
        >
          <div className="min-w-0 space-y-6">
            <div className="grid gap-5 sm:grid-cols-2">
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="art-title">Titre de l'article</Label>
                <Input
                  id="art-title"
                  value={form.title}
                  onChange={(e) => {
                    const nextTitle = e.target.value;
                    setForm((prev) => ({
                      ...prev,
                      title: nextTitle,
                      slug: slugTouched ? prev.slug : slugify(nextTitle),
                    }));
                  }}
                  placeholder="Ex. Comprendre le rendu serveur avec TanStack Start"
                  className="rounded-none text-base"
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="art-slug">Slug URL canonique</Label>
                  <button
                    type="button"
                    onClick={() => {
                      setSlugTouched(false);
                      setForm((prev) => ({ ...prev, slug: slugify(prev.title) }));
                    }}
                    className="text-xs text-primary hover:underline"
                  >
                    Régénérer
                  </button>
                </div>
                <Input
                  id="art-slug"
                  value={form.slug}
                  onChange={(e) => {
                    setSlugTouched(true);
                    setForm((prev) => ({ ...prev, slug: slugify(e.target.value) }));
                  }}
                  placeholder="comprendre-rendu-serveur"
                  className="rounded-none font-mono text-base md:text-sm"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="art-category">Catégorie</Label>
                <select
                  id="art-category"
                  value={form.category_id}
                  onChange={(e) => setForm((prev) => ({ ...prev, category_id: e.target.value }))}
                  className="flex h-9 w-full border border-input bg-background px-3 text-base focus-visible:outline-2 focus-visible:outline-primary md:text-sm"
                >
                  <option value="">Aucune catégorie</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="art-excerpt">Extrait / Meta description SEO</Label>
                <span
                  className={`text-xs tabular-nums ${
                    form.excerpt.length >= 120 && form.excerpt.length <= 160
                      ? "text-primary"
                      : "text-muted-foreground"
                  }`}
                >
                  {form.excerpt.length} / 160 car.
                </span>
              </div>
              <Textarea
                id="art-excerpt"
                rows={3}
                value={form.excerpt}
                onChange={(e) => setForm((prev) => ({ ...prev, excerpt: e.target.value }))}
                placeholder="Résumé concis de l'article utilisé sur les cartes, Open Graph et Google (idéalement 120 à 160 caractères)."
                className="rounded-none"
              />
            </div>

            <div className="space-y-3 border border-border p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Label htmlFor="art-cover-url">
                  Image de couverture (Google Images &amp; Social)
                </Label>
                <div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/avif,image/gif"
                    className="hidden"
                    onChange={(e) => void handleCoverFileChange(e.target.files?.[0])}
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={uploadingCover}
                    onClick={() => fileInputRef.current?.click()}
                    className="rounded-none"
                  >
                    <Upload aria-hidden="true" />
                    {uploadingCover ? "Envoi..." : "Téléverser une image"}
                  </Button>
                </div>
              </div>

              <Input
                id="art-cover-url"
                type="url"
                value={form.cover_url}
                onChange={(e) => setForm((prev) => ({ ...prev, cover_url: e.target.value }))}
                placeholder="https://.../cover.webp"
                className="rounded-none"
              />

              <div className="space-y-1.5">
                <Label htmlFor="art-cover-alt">Texte alternatif descriptif (attribut alt)</Label>
                <Input
                  id="art-cover-alt"
                  value={form.cover_alt}
                  onChange={(e) => setForm((prev) => ({ ...prev, cover_alt: e.target.value }))}
                  placeholder="Décrivez précisément ce que montre l'image pour l'accessibilité et Google Images"
                  className="rounded-none"
                />
              </div>

              {safeCoverPreview ? (
                <div className="mt-2 border border-border">
                  <img
                    src={safeCoverPreview}
                    alt={form.cover_alt || "Aperçu de l'image de couverture"}
                    className="aspect-[16/9] w-full object-cover"
                  />
                </div>
              ) : (
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <ImagePlus aria-hidden="true" className="h-4 w-4" />
                  <span>
                    En l'absence d'image personnalisée, l'image éditoriale Codeblog est utilisée
                    pour Open Graph.
                  </span>
                </div>
              )}
            </div>

            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Label htmlFor="art-content">Contenu éditorial (HTML structuré)</Label>
                <div className="flex border border-border">
                  <button
                    type="button"
                    onClick={() => setEditorMode("write")}
                    className={`px-3 py-1 text-xs font-medium ${
                      editorMode === "write"
                        ? "bg-primary text-primary-foreground"
                        : "bg-background text-muted-foreground"
                    }`}
                  >
                    Édition
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditorMode("preview")}
                    className={`px-3 py-1 text-xs font-medium ${
                      editorMode === "preview"
                        ? "bg-primary text-primary-foreground"
                        : "bg-background text-muted-foreground"
                    }`}
                  >
                    Aperçu ({readingMinutesPreview} min)
                  </button>
                </div>
              </div>

              {editorMode === "write" ? (
                <>
                  <div className="flex flex-wrap gap-1.5 border border-border bg-muted/40 p-2">
                    {[
                      { label: "H2", snippet: "<h2>Sous-titre de section</h2>" },
                      { label: "H3", snippet: "<h3>Sous-section</h3>" },
                      { label: "Paragraphe", snippet: "<p>Votre paragraphe ici.</p>" },
                      {
                        label: "Citation",
                        snippet: "<blockquote>Citation importante.</blockquote>",
                      },
                      {
                        label: "Code",
                        snippet: '<pre><code>const message = "Bonjour Codeblog";</code></pre>',
                      },
                      {
                        label: "Liste",
                        snippet: "<ul>\n  <li>Premier point</li>\n  <li>Deuxième point</li>\n</ul>",
                      },
                      {
                        label: "Lien",
                        snippet: '<a href="https://exemple.fr">Texte du lien</a>',
                      },
                    ].map((tool) => (
                      <button
                        key={tool.label}
                        type="button"
                        onClick={() => insertSnippet(tool.snippet)}
                        className="border border-border bg-background px-2.5 py-1 text-xs font-medium text-foreground transition-colors hover:border-primary hover:text-primary"
                      >
                        + {tool.label}
                      </button>
                    ))}
                  </div>
                  <Textarea
                    ref={contentTextareaRef}
                    id="art-content"
                    rows={16}
                    value={form.content}
                    onChange={(e) => setForm((prev) => ({ ...prev, content: e.target.value }))}
                    className="rounded-none font-mono text-base leading-relaxed md:text-sm"
                  />
                </>
              ) : (
                <div className="min-h-64 min-w-0 border border-border bg-background p-4 sm:p-6">
                  <div
                    className="prose-article"
                    dangerouslySetInnerHTML={{ __html: sanitizedPreviewHtml }}
                  />
                </div>
              )}
            </div>

            <div className="space-y-4 border border-border p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Paperclip aria-hidden="true" className="h-4 w-4 text-primary" />
                  <h2 className="font-serif text-xl text-foreground">
                    Fichiers &amp; pièces jointes
                  </h2>
                </div>
                <span className="text-xs text-muted-foreground">
                  PDF, audio, vidéo, images ou archives (max 25 Mo)
                </span>
              </div>

              {!form.id ? (
                <p className="border border-dashed border-border bg-muted/20 p-4 text-xs text-muted-foreground">
                  Enregistrez d'abord l'article (brouillon ou publié) pour y joindre des fichiers
                  téléchargeables ou des liens médias.
                </p>
              ) : (
                <>
                  <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto]">
                    <Input
                      value={attachmentTitle}
                      onChange={(e) => setAttachmentTitle(e.target.value)}
                      placeholder="Titre affiché (optionnel pour l'envoi de fichier)"
                      className="rounded-none"
                    />
                    <div>
                      <input
                        ref={attachmentInputRef}
                        type="file"
                        className="hidden"
                        onChange={(e) => void handleUploadAttachment(e.target.files?.[0])}
                      />
                      <Button
                        type="button"
                        variant="outline"
                        disabled={uploadingAttachment}
                        onClick={() => attachmentInputRef.current?.click()}
                        className="w-full rounded-none"
                      >
                        <Upload aria-hidden="true" />
                        {uploadingAttachment ? "Envoi..." : "Envoyer un fichier"}
                      </Button>
                    </div>
                  </div>

                  <form
                    onSubmit={handleAddAttachmentByUrl}
                    className="grid gap-2 border-t border-border pt-4 sm:grid-cols-[minmax(0,1fr)_130px_auto]"
                  >
                    <Input
                      type="url"
                      value={attachmentUrl}
                      onChange={(e) => setAttachmentUrl(e.target.value)}
                      placeholder="Ou coller une URL externe (https://...)"
                      className="rounded-none"
                    />
                    <select
                      aria-label="Type de fichier"
                      value={attachmentType}
                      onChange={(e) => setAttachmentType(e.target.value as AttachmentFileType)}
                      className="flex h-9 w-full border border-input bg-background px-2.5 text-base focus-visible:outline-2 focus-visible:outline-primary md:text-sm"
                    >
                      <option value="pdf">PDF</option>
                      <option value="audio">Audio</option>
                      <option value="video">Vidéo</option>
                      <option value="image">Image</option>
                      <option value="archive">Archive / Code</option>
                      <option value="other">Autre</option>
                    </select>
                    <Button
                      type="submit"
                      variant="outline"
                      disabled={addingAttachmentUrl || !attachmentUrl.trim()}
                      className="rounded-none"
                    >
                      <Link2 aria-hidden="true" />
                      {addingAttachmentUrl ? "Ajout..." : "Ajouter le lien"}
                    </Button>
                  </form>

                  {attachments.length > 0 && (
                    <ul className="divide-y divide-border border border-border">
                      {attachments.map((att) => (
                        <li
                          key={att.id}
                          className="flex items-center justify-between gap-3 px-4 py-2.5 text-sm"
                        >
                          <div className="min-w-0">
                            <p className="truncate font-medium text-foreground">{att.title}</p>
                            <p className="text-xs text-muted-foreground uppercase">
                              {att.file_type}
                              {formatFileSize(att.size_bytes)
                                ? ` · ${formatFileSize(att.size_bytes)}`
                                : ""}
                            </p>
                          </div>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => void handleDeleteAttachment(att.id)}
                            aria-label={`Supprimer ${att.title}`}
                            className="rounded-none text-destructive hover:bg-destructive/10 hover:text-destructive"
                          >
                            <Trash2 aria-hidden="true" />
                          </Button>
                        </li>
                      ))}
                    </ul>
                  )}
                </>
              )}
            </div>
          </div>

          <aside className="min-w-0 space-y-6">
            <div className="border border-border p-5 sm:p-6">
              <h2 className="font-serif text-xl text-foreground">Publication</h2>
              <div className="mt-4 space-y-4">
                <div className="space-y-1.5">
                  <Label htmlFor="art-author">Auteur affiché</Label>
                  <Input
                    id="art-author"
                    value={form.author_name}
                    onChange={(e) => setForm((prev) => ({ ...prev, author_name: e.target.value }))}
                    className="rounded-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="art-status">Statut</Label>
                  <select
                    id="art-status"
                    value={form.status}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        status: e.target.value as ArticleStatus,
                      }))
                    }
                    className="flex h-9 w-full border border-input bg-background px-3 text-base focus-visible:outline-2 focus-visible:outline-primary md:text-sm"
                  >
                    <option value="draft">Brouillon (non indexé)</option>
                    <option value="published">Publié (public &amp; sitemap)</option>
                  </select>
                </div>

                <div className="flex flex-col gap-2 pt-2">
                  <Button
                    type="button"
                    disabled={savingArticle}
                    onClick={() => void handleSaveArticle("published")}
                    className="w-full rounded-none"
                  >
                    {savingArticle ? "Enregistrement..." : "Publier maintenant"}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    disabled={savingArticle}
                    onClick={() => void handleSaveArticle("draft")}
                    className="w-full rounded-none"
                  >
                    Enregistrer en brouillon
                  </Button>
                  {form.id && form.status === "published" && (
                    <Link
                      to="/article/$slug"
                      params={{ slug: effectiveSlug }}
                      className="inline-flex h-9 items-center justify-center border border-border text-xs font-medium hover:border-primary hover:text-primary"
                    >
                      Ouvrir l'article en ligne
                    </Link>
                  )}
                </div>
              </div>
            </div>

            <div className="border border-border bg-muted/20 p-6">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
                Aperçu Google SERP
              </p>
              <div className="mt-4 space-y-1 border border-border bg-background p-4">
                <p className="truncate text-xs text-muted-foreground">{seoCanonicalPreview}</p>
                <p className="line-clamp-2 text-base font-medium text-primary">{seoTitleText}</p>
                <p className="line-clamp-3 text-xs leading-relaxed text-muted-foreground">
                  {seoDescText}
                </p>
              </div>
              <ul className="mt-4 space-y-1.5 text-xs text-muted-foreground tabular-nums">
                <li>
                  Titre SEO : <strong>{seoTitleText.length}</strong> car. (recommandé : 30–65)
                </li>
                <li>
                  Description : <strong>{form.excerpt.trim().length}</strong> car. (recommandé :
                  120–160)
                </li>
                <li>
                  Temps de lecture estimé : <strong>{readingMinutesPreview} min</strong>
                </li>
                <li>Données structurées : BlogPosting + BreadcrumbList auto</li>
              </ul>
            </div>
          </aside>
        </section>
      )}

      {activeTab === "categories" && (
        <section
          className="mt-8 grid gap-8 md:grid-cols-[340px_minmax(0,1fr)] md:gap-10"
          aria-label="Catégories"
        >
          <form
            onSubmit={handleCreateCategory}
            className="h-fit min-w-0 border border-border p-5 sm:p-6"
          >
            <h2 className="font-serif text-2xl text-foreground">Nouvelle catégorie</h2>
            <div className="mt-5 space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="cat-name">Nom de la catégorie</Label>
                <Input
                  id="cat-name"
                  required
                  value={newCategoryName}
                  onChange={(e) => {
                    const val = e.target.value;
                    setNewCategoryName(val);
                    setNewCategorySlug(slugify(val));
                  }}
                  placeholder="Ex. Architecture Web"
                  className="rounded-none"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="cat-slug">Slug URL</Label>
                <Input
                  id="cat-slug"
                  value={newCategorySlug}
                  onChange={(e) => setNewCategorySlug(slugify(e.target.value))}
                  placeholder="architecture-web"
                  className="rounded-none font-mono text-base md:text-sm"
                />
              </div>
              <Button type="submit" disabled={creatingCategory} className="w-full rounded-none">
                {creatingCategory ? "Création..." : "Créer la catégorie"}
              </Button>
            </div>
          </form>

          <div className="min-w-0">
            <h2 className="font-serif text-2xl text-foreground">Catégories existantes</h2>
            {categories.length === 0 ? (
              <p className="mt-4 text-sm text-muted-foreground">
                Aucune catégorie créée pour le moment.
              </p>
            ) : (
              <div className="mt-4 divide-y divide-border border border-border">
                {categories.map((cat) => (
                  <div
                    key={cat.id}
                    className="flex flex-wrap items-center justify-between gap-3 p-4"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-serif text-lg text-foreground">{cat.name}</p>
                      <p className="truncate text-xs text-muted-foreground">
                        /categorie/{cat.slug}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Link
                        to="/categorie/$slug"
                        params={{ slug: cat.slug }}
                        className="border border-border px-3 py-1.5 text-xs font-medium hover:border-primary hover:text-primary"
                      >
                        Voir
                      </Link>
                      {confirmDeleteCatId === cat.id ? (
                        <>
                          <Button
                            type="button"
                            variant="destructive"
                            size="sm"
                            onClick={() => void handleDeleteCategory(cat.id)}
                            className="rounded-none"
                          >
                            Confirmer
                          </Button>
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => setConfirmDeleteCatId(null)}
                            className="rounded-none"
                          >
                            Annuler
                          </Button>
                        </>
                      ) : (
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => setConfirmDeleteCatId(cat.id)}
                          aria-label={`Supprimer la catégorie ${cat.name}`}
                          className="rounded-none text-destructive hover:bg-destructive/10 hover:text-destructive"
                        >
                          <Trash2 aria-hidden="true" />
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      )}
      {activeTab === "reviews" && (
        <section className="mt-8" aria-label="Modération des avis lecteurs">
          <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-border pb-4">
            <div>
              <h2 className="font-serif text-2xl text-foreground">Avis et messages vocaux</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Les adresses Gmail des lecteurs sont visibles uniquement ici et ne sont jamais
                publiées sur le site.
              </p>
            </div>
            <span className="text-xs text-muted-foreground tabular-nums">
              {reviews.length} {reviews.length <= 1 ? "avis enregistré" : "avis enregistrés"}
            </span>
          </div>

          {reviews.length === 0 ? (
            <div className="mt-8 border border-dashed border-border p-12 text-center">
              <p className="font-serif text-2xl text-foreground">
                Aucun avis lecteur pour le moment
              </p>
              <p className="mt-2 text-sm text-muted-foreground">
                Les avis écrits et vocaux déposés sous vos articles apparaîtront ici pour réponse et
                modération.
              </p>
            </div>
          ) : (
            <div className="mt-6 space-y-5">
              {reviews.map((review) => {
                const safeAudio = review.audio_url ? sanitizeSafeUrl(review.audio_url) : "";
                return (
                  <article
                    key={review.id}
                    className="min-w-0 border border-border bg-background p-4 sm:p-6"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2 text-sm">
                          <span className="font-semibold text-foreground break-words">
                            {review.author_first_name}
                          </span>
                          <span className="max-w-full border border-border bg-muted/40 px-2 py-0.5 font-mono text-xs text-muted-foreground break-all">
                            {review.gmail}
                          </span>
                          <span className="text-xs text-muted-foreground">
                            · {formatDate(review.created_at)}
                          </span>
                        </div>
                        {review.article && (
                          <p className="mt-1 text-xs text-muted-foreground break-words">
                            Sur l'article :{" "}
                            <Link
                              to="/article/$slug"
                              params={{ slug: review.article.slug }}
                              className="text-primary hover:underline"
                            >
                              {review.article.title}
                            </Link>
                          </p>
                        )}
                      </div>

                      <div className="flex items-center gap-3">
                        <div
                          className="flex items-center gap-0.5"
                          aria-label={`Note : ${review.rating} sur 5`}
                        >
                          {[1, 2, 3, 4, 5].map((star) => (
                            <Star
                              key={star}
                              aria-hidden="true"
                              className={`h-4 w-4 ${
                                star <= review.rating ? "fill-primary text-primary" : "text-border"
                              }`}
                            />
                          ))}
                        </div>

                        {confirmDeleteReviewId === review.id ? (
                          <div className="flex items-center gap-1">
                            <Button
                              type="button"
                              variant="destructive"
                              size="sm"
                              onClick={() => void handleDeleteReview(review.id)}
                              className="rounded-none"
                            >
                              Confirmer
                            </Button>
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => setConfirmDeleteReviewId(null)}
                              className="rounded-none"
                            >
                              Annuler
                            </Button>
                          </div>
                        ) : (
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => setConfirmDeleteReviewId(review.id)}
                            aria-label={`Supprimer l'avis de ${review.author_first_name}`}
                            className="rounded-none text-destructive hover:bg-destructive/10 hover:text-destructive"
                          >
                            <Trash2 aria-hidden="true" />
                          </Button>
                        )}
                      </div>
                    </div>

                    {review.body && (
                      <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-foreground/90 break-words">
                        {review.body}
                      </p>
                    )}

                    {safeAudio && (
                      <div className="mt-4 min-w-0 border border-border bg-muted/20 p-3">
                        <audio
                          controls
                          preload="metadata"
                          src={safeAudio}
                          className="w-full max-w-full min-w-0"
                        />
                      </div>
                    )}

                    <div className="mt-5 border-t border-border pt-4">
                      <Label
                        htmlFor={`reply-${review.id}`}
                        className="text-xs uppercase tracking-wider"
                      >
                        Réponse de l'auteur ({SITE_OWNER})
                      </Label>
                      <div className="mt-2 flex flex-col gap-2 sm:flex-row">
                        <Textarea
                          id={`reply-${review.id}`}
                          rows={2}
                          value={replyDrafts[review.id] ?? ""}
                          onChange={(e) =>
                            setReplyDrafts((prev) => ({
                              ...prev,
                              [review.id]: e.target.value,
                            }))
                          }
                          placeholder="Écrire une réponse publique à ce lecteur..."
                          className="rounded-none text-base md:text-sm"
                        />
                        <Button
                          type="button"
                          size="sm"
                          disabled={savingReplyId === review.id}
                          onClick={() => void handleSaveReply(review.id)}
                          className="shrink-0 rounded-none sm:self-end"
                        >
                          {savingReplyId === review.id ? "Envoi..." : "Enregistrer la réponse"}
                        </Button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      )}

      {activeTab === "subscribers" &&
        (() => {
          const paidSubscribers = subscribers.filter((s) => getPlanSummaryById(s.plan_id).isPaid);
          const freeSubscribers = subscribers.filter((s) => !getPlanSummaryById(s.plan_id).isPaid);
          const visibleSubscribers =
            subscriberSegment === "paid" ? paidSubscribers : freeSubscribers;
          return (
            <section className="mt-8" aria-label="Gestion des abonnés">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-4">
                <div>
                  <h2 className="font-serif text-2xl text-foreground">
                    Abonnés payants &amp; lecteurs gratuits
                  </h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Les deux modules sont séparés : les demandes de forfaits payants n'apparaissent
                    jamais dans la liste de la newsletter gratuite.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="text-xs text-muted-foreground tabular-nums">
                    {visibleSubscribers.filter((s) => s.status === "active").length} actif
                    {visibleSubscribers.filter((s) => s.status === "active").length > 1
                      ? "s"
                      : ""}{" "}
                    · {visibleSubscribers.length} total
                  </span>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={visibleSubscribers.every((s) => s.status !== "active")}
                    onClick={() => void handleCopyActiveSubscriberEmails()}
                    className="rounded-none"
                  >
                    {copiedSubscribers ? (
                      <>
                        <Check aria-hidden="true" className="h-4 w-4 text-primary" />
                        Adresses copiées
                      </>
                    ) : (
                      <>
                        <Copy aria-hidden="true" className="h-4 w-4" />
                        Copier les actifs
                      </>
                    )}
                  </Button>
                </div>
              </div>

              {SUBSCRIPTIONS_LOCKED && (
                <div
                  role="status"
                  className="mt-5 flex items-start gap-3 border border-primary/40 bg-accent/50 px-4 py-3 text-sm text-foreground"
                >
                  <Lock aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                  <p className="leading-relaxed">
                    <strong>Section « S'abonner » verrouillée :</strong> les pages{" "}
                    <code className="border border-border bg-background px-1 py-0.5 font-mono text-xs">
                      /abonnement
                    </code>
                    ,{" "}
                    <code className="border border-border bg-background px-1 py-0.5 font-mono text-xs">
                      /souscrire
                    </code>{" "}
                    et{" "}
                    <code className="border border-border bg-background px-1 py-0.5 font-mono text-xs">
                      /acces-gratuit
                    </code>{" "}
                    sont bloquées pour le public et réservées aux administrateurs connectés. Pour
                    bloquer aussi les insertions directes dans la base Supabase, exécutez{" "}
                    <code className="border border-border bg-background px-1 py-0.5 font-mono text-xs">
                      backend/supabase/subscriptions-lock.sql
                    </code>{" "}
                    dans le SQL Editor.
                  </p>
                </div>
              )}

              <div
                role="tablist"
                aria-label="Séparer les abonnés payants et gratuits"
                className="mt-5 flex flex-wrap gap-2"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={subscriberSegment === "paid"}
                  onClick={() => setSubscriberSegment("paid")}
                  className={`cursor-pointer border px-4 py-2 text-sm font-medium transition-colors ${
                    subscriberSegment === "paid"
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-background text-muted-foreground hover:text-foreground"
                  }`}
                >
                  Forfaits payants ({paidSubscribers.length})
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={subscriberSegment === "free"}
                  onClick={() => setSubscriberSegment("free")}
                  className={`cursor-pointer border px-4 py-2 text-sm font-medium transition-colors ${
                    subscriberSegment === "free"
                      ? "border-foreground bg-foreground text-background"
                      : "border-border bg-background text-muted-foreground hover:text-foreground"
                  }`}
                >
                  Accès gratuit — Newsletter ({freeSubscribers.length})
                </button>
              </div>

              {subscribersMissingTable ? (
                <div className="mt-8 border border-primary/40 bg-accent/50 p-6">
                  <div className="flex items-start gap-3">
                    <Database aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
                    <div className="min-w-0">
                      <h3 className="font-serif text-xl text-foreground">
                        Table newsletter_subscribers non créée
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-foreground/85">
                        Exécutez le fichier{" "}
                        <code className="border border-border bg-background px-1.5 py-0.5 font-mono text-xs">
                          backend/supabase/subscriptions.sql
                        </code>{" "}
                        dans le SQL Editor de votre projet Supabase pour activer l'enregistrement et
                        la gestion des abonnés.
                      </p>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => void loadWorkspaceData()}
                        className="mt-4 rounded-none bg-background"
                      >
                        Revérifier
                      </Button>
                    </div>
                  </div>
                </div>
              ) : visibleSubscribers.length === 0 ? (
                <div className="mt-8 border border-dashed border-border p-12 text-center">
                  <p className="font-serif text-2xl text-foreground">
                    {subscriberSegment === "paid"
                      ? "Aucune demande de forfait payant"
                      : "Aucun lecteur gratuit pour le moment"}
                  </p>
                  <p className="mt-2 text-sm text-muted-foreground">
                    {subscriberSegment === "paid" ? (
                      <>
                        Les demandes soumises depuis{" "}
                        <Link to="/souscrire" className="text-primary underline">
                          Souscrire à un forfait payant
                        </Link>{" "}
                        apparaîtront ici.
                      </>
                    ) : (
                      <>
                        Les inscriptions soumises depuis{" "}
                        <Link to="/acces-gratuit" className="text-primary underline">
                          Accès gratuit
                        </Link>{" "}
                        apparaîtront ici.
                      </>
                    )}
                  </p>
                </div>
              ) : (
                <div className="mt-6 overflow-x-auto border border-border">
                  <table className="w-full min-w-[640px] border-collapse text-left text-sm">
                    <thead>
                      <tr className="border-b border-border bg-muted/40 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        <th className="px-4 py-3">
                          {subscriberSegment === "paid" ? "Abonné" : "Lecteur"}
                        </th>
                        <th className="px-4 py-3">
                          {subscriberSegment === "paid" ? "Forfait" : "Module"}
                        </th>
                        <th className="px-4 py-3">Fréquence</th>
                        <th className="px-4 py-3">Rubriques</th>
                        <th className="px-4 py-3">Statut</th>
                        <th className="px-4 py-3">Inscription</th>
                        <th className="px-4 py-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border bg-background">
                      {visibleSubscribers.map((subscriber) => {
                        const plan = getPlanSummaryById(subscriber.plan_id);
                        const cycleLabel = !plan.isPaid
                          ? "Gratuit (0 €)"
                          : subscriber.billing_cycle === "annual"
                            ? `${plan.annualPriceEur} € / an`
                            : `${plan.monthlyPriceEur} € / mois`;
                        const frequencyLabel =
                          subscriber.frequency === "instant"
                            ? "Chaque article"
                            : subscriber.frequency === "monthly"
                              ? "Mensuelle"
                              : "Hebdomadaire";
                        const nextStatus: SubscriptionStatus =
                          subscriber.status === "active" ? "unsubscribed" : "active";
                        return (
                          <tr key={subscriber.id}>
                            <td className="px-4 py-3">
                              <div className="font-medium text-foreground break-all">
                                {subscriber.email}
                              </div>
                              {subscriber.first_name && (
                                <div className="text-xs text-muted-foreground">
                                  {subscriber.first_name}
                                </div>
                              )}
                            </td>
                            <td className="px-4 py-3">
                              <div className="font-medium text-foreground">{plan.name}</div>
                              <div className="text-xs text-muted-foreground">{cycleLabel}</div>
                            </td>
                            <td className="px-4 py-3 text-muted-foreground">{frequencyLabel}</td>
                            <td className="px-4 py-3 text-xs text-muted-foreground">
                              {subscriber.topics.length > 0
                                ? subscriber.topics.join(", ")
                                : "Toutes"}
                            </td>
                            <td className="px-4 py-3">
                              <span
                                className={`inline-block border px-2 py-0.5 text-xs ${
                                  subscriber.status === "active"
                                    ? "border-primary/40 bg-accent/60 text-primary"
                                    : "border-border bg-muted/40 text-muted-foreground"
                                }`}
                              >
                                {subscriber.status === "active" ? "Actif" : "Désabonné"}
                              </span>
                            </td>
                            <td className="px-4 py-3 text-xs text-muted-foreground whitespace-nowrap">
                              {formatDate(subscriber.created_at)}
                            </td>
                            <td className="px-4 py-3 text-right whitespace-nowrap">
                              <div className="inline-flex items-center gap-1.5">
                                <Button
                                  type="button"
                                  variant="outline"
                                  size="sm"
                                  disabled={updatingSubscriberId === subscriber.id}
                                  onClick={() =>
                                    void handleToggleSubscriberStatus(subscriber, nextStatus)
                                  }
                                  className="rounded-none text-xs"
                                >
                                  {subscriber.status === "active" ? "Désabonner" : "Réactiver"}
                                </Button>
                                {confirmDeleteSubscriberId === subscriber.id ? (
                                  <>
                                    <Button
                                      type="button"
                                      variant="destructive"
                                      size="sm"
                                      onClick={() => void handleDeleteSubscriber(subscriber.id)}
                                      className="rounded-none text-xs"
                                    >
                                      Confirmer
                                    </Button>
                                    <Button
                                      type="button"
                                      variant="outline"
                                      size="sm"
                                      onClick={() => setConfirmDeleteSubscriberId(null)}
                                      className="rounded-none text-xs"
                                    >
                                      Annuler
                                    </Button>
                                  </>
                                ) : (
                                  <Button
                                    type="button"
                                    variant="ghost"
                                    size="sm"
                                    aria-label={`Supprimer ${subscriber.email}`}
                                    onClick={() => setConfirmDeleteSubscriberId(subscriber.id)}
                                    className="rounded-none text-destructive hover:bg-destructive/10 hover:text-destructive"
                                  >
                                    <Trash2 aria-hidden="true" className="h-4 w-4" />
                                  </Button>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          );
        })()}
    </Page>
  );
}
