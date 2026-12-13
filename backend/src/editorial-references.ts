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

export const VERIFIED_WEB_RESOURCES: VerifiedWebResource[] = [
  {
    id: "mdn",
    name: "MDN Web Docs",
    domain: "developer.mozilla.org",
    url: "https://developer.mozilla.org/fr/",
    category: "Documentation officielle",
    description:
      "Référence ouverte des standards du Web (HTML, CSS, JavaScript, HTTP et API navigateurs) maintenue par Mozilla et la communauté.",
  },
  {
    id: "webdev",
    name: "web.dev — Core Web Vitals",
    domain: "web.dev",
    url: "https://web.dev/articles/vitals?hl=fr",
    category: "Documentation officielle",
    description:
      "Guides de performance Web, accessibilité et signaux Core Web Vitals publiés par l'équipe Chrome pour améliorer l'expérience utilisateur et l'indexation.",
  },
  {
    id: "typescript",
    name: "TypeScript Documentation",
    domain: "typescriptlang.org",
    url: "https://www.typescriptlang.org/docs/",
    category: "Documentation officielle",
    description:
      "Documentation officielle du langage typé qui étend JavaScript afin de détecter les erreurs dès l'écriture du code.",
  },
  {
    id: "tanstack",
    name: "TanStack Start & Router",
    domain: "tanstack.com",
    url: "https://tanstack.com/start/latest",
    category: "Documentation officielle",
    description:
      "Framework React full-stack centré sur la sûreté de typage, le rendu serveur SSR, les fonctions serveur et le routage par fichiers.",
  },
  {
    id: "supabase",
    name: "Supabase Documentation",
    domain: "supabase.com",
    url: "https://supabase.com/docs",
    category: "Documentation officielle",
    description:
      "Plateforme backend open source construite sur PostgreSQL avec authentification, API instantanées, politiques RLS et stockage objet.",
  },
  {
    id: "owasp",
    name: "OWASP Top 10",
    domain: "owasp.org",
    url: "https://owasp.org/www-project-top-ten/",
    category: "Sécurité & Standards",
    description:
      "Référentiel international des dix risques critiques de sécurité des applications Web : contrôle d'accès, injections, configuration et chaîne logicielle.",
  },
  {
    id: "w3c",
    name: "W3C — Standards du Web",
    domain: "w3.org",
    url: "https://www.w3.org/",
    category: "Sécurité & Standards",
    description:
      "Consortium international définissant les spécifications ouvertes du Web, l'accessibilité numérique (WCAG) et l'interopérabilité.",
  },
  {
    id: "github",
    name: "GitHub Open Source",
    domain: "github.com",
    url: "https://github.com/explore",
    category: "Réseau développeurs",
    description:
      "Plateforme mondiale d'hébergement de code, de collaboration logicielle et de découverte des projets open source.",
  },
  {
    id: "afup",
    name: "AFUP — Communauté Web francophone",
    domain: "afup.org",
    url: "https://afup.org/",
    category: "Réseau développeurs",
    description:
      "Association française animant des conférences, antennes locales et retours d'expérience autour de l'ingénierie Web et de la qualité logicielle.",
  },
  {
    id: "humancoders",
    name: "Human Coders",
    domain: "humancoders.com",
    url: "https://www.humancoders.com/",
    category: "Réseau développeurs",
    description:
      "Média et communauté francophone consacrés à la veille technique, aux langages modernes et aux bonnes pratiques de développement.",
  },
  {
    id: "devto",
    name: "DEV Community",
    domain: "dev.to",
    url: "https://dev.to/",
    category: "Réseau développeurs",
    description:
      "Réseau international d'articles techniques, d'analyses d'architecture et d'échanges entre développeurs.",
  },
  {
    id: "stackoverflow",
    name: "Stack Overflow",
    domain: "stackoverflow.com",
    url: "https://stackoverflow.com/",
    category: "Réseau développeurs",
    description:
      "Base de connaissances communautaire de référence pour résoudre des problématiques concrètes de programmation et de débogage.",
  },
];
