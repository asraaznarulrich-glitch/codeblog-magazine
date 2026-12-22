export type EditorialPillar = {
  id: string;
  title: string;
  eyebrow: string;
  description: string;
  standards: string[];
};

export type VerifiedWebResource = {
  id: string;
  name: string;
  domain: string;
  url: string;
  category: "Documentation officielle" | "Sécurité & Standards" | "Réseau développeurs";
  description: string;
};

export const EDITORIAL_PILLARS: EditorialPillar[] = [
  {
    id: "ssr-architecture",
    eyebrow: "Architecture Web",
    title: "Rendu serveur (SSR), routage typé et SEO technique",
    description:
      "Conception d'applications React 19 et TypeScript avec TanStack Start : génération HTML côté serveur, métadonnées canoniques, sitemap dynamique et données structurées Schema.org.",
    standards: ["TanStack Start", "React 19", "Schema.org", "HTTP/SSR"],
  },
  {
    id: "web-performance",
    eyebrow: "Performance & Qualité",
    title: "Core Web Vitals, accessibilité et médias optimisés",
    description:
      "Optimisation mesurable des temps de chargement (LCP ≤ 2,5 s), de la réactivité aux interactions (INP ≤ 200 ms) et de la stabilité visuelle (CLS ≤ 0,1) sur mobile et ordinateur.",
    standards: ["LCP / INP / CLS", "WCAG", "Images Web", "Sémantique HTML5"],
  },
  {
    id: "supabase-data",
    eyebrow: "Backend & Données",
    title: "PostgreSQL, Row Level Security et stockage média",
    description:
      "Modélisation relationnelle sur Supabase, politiques d'accès RLS par rôle, authentification auteur et hébergement sécurisé des ressources éditoriales.",
    standards: ["PostgreSQL", "Supabase Auth", "RLS", "Storage"],
  },
  {
    id: "web-security",
    eyebrow: "Sécurité applicative",
    title: "Assainissement HTML, contrôle d'accès et référentiel OWASP",
    description:
      "Prévention des injections XSS, validation stricte des URL, protection des espaces privés d'administration et application des recommandations de l'OWASP Top 10.",
    standards: ["OWASP Top 10", "Sanitisation HTML", "HTTPS", "Contrôle d'accès"],
  },
];
