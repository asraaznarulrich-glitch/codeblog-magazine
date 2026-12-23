import { useQuery } from "@tanstack/react-query";
import { Link, useRouterState } from "@tanstack/react-router";
import { ArrowRight, ChevronDown, ChevronLeft, ChevronRight, Menu as MenuIcon } from "lucide-react";
import { useState, type ReactNode } from "react";

import { categoriesQuery } from "@backend/articles";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { BlogMark } from "./BrandMark";
import { Breadcrumbs } from "./Breadcrumbs";
import type { BreadcrumbItem } from "@/lib/seo";
import { CONTACT_EMAIL } from "@/lib/site";

type StaticRoutePath =
  | "/"
  | "/categories"
  | "/redaction"
  | "/abonnement"
  | "/recherche"
  | "/partenariats"
  | "/politique-adhesion"
  | "/confidentialite"
  | "/conditions"
  | "/droits-auteur"
  | "/non-responsabilite";

type MenuSubItem =
  | {
      kind: "route";
      label: string;
      to: StaticRoutePath;
      hash?: string;
    }
  | {
      kind: "category";
      label: string;
      slug: string;
    }
  | {
      kind: "href";
      label: string;
      href: string;
    };

type MenuSectionId =
  | "accueil"
  | "categories"
  | "redaction"
  | "abonnement"
  | "recherche"
  | "partenariats"
  | "politique-adhesion"
  | "confidentialite"
  | "conditions"
  | "droits-auteur"
  | "non-responsabilite";

type MenuSection = {
  id: MenuSectionId;
  group: "explore" | "info";
  label: string;
  to: StaticRoutePath;
  openLabel: string;
  subItems: MenuSubItem[];
};

const menuSections: MenuSection[] = [
  {
    id: "accueil",
    group: "explore",
    label: "Accueil",
    to: "/",
    openLabel: "Ouvrir l'accueil",
    subItems: [
      { kind: "route", label: "Présentation du magazine", to: "/", hash: "presentation" },
      { kind: "route", label: "Derniers articles", to: "/", hash: "latest-articles-heading" },
      { kind: "href", label: "Flux RSS du magazine", href: "/rss.xml" },
    ],
  },
  {
    id: "categories",
    group: "explore",
    label: "Catégories",
    to: "/categories",
    openLabel: "Toutes les catégories",
    subItems: [
      { kind: "route", label: "Rubriques éditoriales", to: "/categories", hash: "rubriques" },
      { kind: "route", label: "Rechercher dans le magazine", to: "/recherche" },
    ],
  },
  {
    id: "redaction",
    group: "explore",
    label: "La rédaction",
    to: "/redaction",
    openLabel: "Ouvrir le profil éditorial",
    subItems: [
      {
        kind: "route",
        label: "Présentation de la rédaction",
        to: "/redaction",
        hash: "presentation",
      },
      { kind: "route", label: "Charte éditoriale", to: "/redaction", hash: "charte" },
      { kind: "route", label: "Archives des publications", to: "/redaction", hash: "articles" },
      { kind: "route", label: "Contact & suivi", to: "/redaction", hash: "contact" },
    ],
  },
  {
    id: "recherche",
    group: "explore",
    label: "Recherche",
    to: "/recherche",
    openLabel: "Ouvrir la recherche",
    subItems: [
      { kind: "route", label: "Rechercher un article", to: "/recherche", hash: "article-search" },
      { kind: "route", label: "Parcourir les catégories", to: "/categories" },
      {
        kind: "route",
        label: "Voir les derniers articles",
        to: "/",
        hash: "latest-articles-heading",
      },
    ],
  },
  {
    id: "partenariats",
    group: "explore",
    label: "Partenariats",
    to: "/partenariats",
    openLabel: "Ouvrir la page Partenariats",
    subItems: [
      { kind: "route", label: "Formats de collaboration", to: "/partenariats", hash: "formats" },
      {
        kind: "route",
        label: "Déroulement d'une collaboration",
        to: "/partenariats",
        hash: "methode",
      },
      {
        kind: "route",
        label: "Nos engagements éditoriaux",
        to: "/partenariats",
        hash: "engagements",
      },
      {
        kind: "route",
        label: "Transparence commerciale",
        to: "/partenariats",
        hash: "transparence",
      },
      {
        kind: "route",
        label: "Cadre et conditions pratiques",
        to: "/partenariats",
        hash: "cadre",
      },
      { kind: "route", label: "Ce que Codeblog n'accepte pas", to: "/partenariats", hash: "refus" },
      {
        kind: "route",
        label: "Résultats et protection des lecteurs",
        to: "/partenariats",
        hash: "resultats",
      },
      { kind: "route", label: "Proposer un partenariat", to: "/partenariats", hash: "proposer" },
    ],
  },
  {
    id: "abonnement",
    group: "explore",
    label: "S'abonner",
    to: "/abonnement",
    openLabel: "Ouvrir la page S'abonner",
    subItems: [
      { kind: "route", label: "Nos 5 forfaits", to: "/abonnement", hash: "forfaits" },
      {
        kind: "route",
        label: "Pourquoi choisir un plan plutôt que l'autre",
        to: "/abonnement",
        hash: "choisir-un-plan",
      },
      { kind: "route", label: "Comparer les offres", to: "/abonnement", hash: "comparatif" },
      {
        kind: "route",
        label: "Souscrire à un forfait",
        to: "/abonnement",
        hash: "souscription",
      },
      { kind: "route", label: "Politique d'adhésion", to: "/politique-adhesion" },
      { kind: "route", label: "Flux RSS gratuit", to: "/abonnement", hash: "rss" },
      {
        kind: "route",
        label: "Questions & désabonnement",
        to: "/abonnement",
        hash: "faq",
      },
    ],
  },
  {
    id: "politique-adhesion",
    group: "info",
    label: "Politique d'adhésion",
    to: "/politique-adhesion",
    openLabel: "Ouvrir la politique d'adhésion",
    subItems: [
      {
        kind: "route",
        label: "1. Objet et champ d'application",
        to: "/politique-adhesion",
        hash: "objet",
      },
      {
        kind: "route",
        label: "2. Les 5 forfaits d'adhésion",
        to: "/politique-adhesion",
        hash: "forfaits",
      },
      {
        kind: "route",
        label: "3. Inscription et activation",
        to: "/politique-adhesion",
        hash: "inscription",
      },
      {
        kind: "route",
        label: "4. Cycle mensuel et cycle annuel",
        to: "/politique-adhesion",
        hash: "facturation",
      },
      {
        kind: "route",
        label: "5. Changement de forfait et préférences",
        to: "/politique-adhesion",
        hash: "evolution",
      },
      {
        kind: "route",
        label: "6. Résiliation et désabonnement",
        to: "/politique-adhesion",
        hash: "resiliation",
      },
      {
        kind: "route",
        label: "7. Usages autorisés et forfait Équipe",
        to: "/politique-adhesion",
        hash: "usage-equipe",
      },
      {
        kind: "route",
        label: "8. Protection des données personnelles",
        to: "/politique-adhesion",
        hash: "donnees",
      },
      {
        kind: "route",
        label: "9. Modifications et contact",
        to: "/politique-adhesion",
        hash: "modifications-contact",
      },
    ],
  },
  {
    id: "confidentialite",
    group: "info",
    label: "Confidentialité",
    to: "/confidentialite",
    openLabel: "Ouvrir la politique complète",
    subItems: [
      {
        kind: "route",
        label: "1. Responsable du traitement et contact",
        to: "/confidentialite",
        hash: "responsable",
      },
      {
        kind: "route",
        label: "2. Données concernées",
        to: "/confidentialite",
        hash: "donnees",
      },
      { kind: "route", label: "3. Avis écrits", to: "/confidentialite", hash: "avis-ecrits" },
      {
        kind: "route",
        label: "4. Avis vocaux et protection de la voix",
        to: "/confidentialite",
        hash: "avis-vocaux",
      },
      {
        kind: "route",
        label: "5. Finalités et bases légales",
        to: "/confidentialite",
        hash: "finalites",
      },
      {
        kind: "route",
        label: "6. Durées de conservation",
        to: "/confidentialite",
        hash: "conservation",
      },
      {
        kind: "route",
        label: "7. Statistiques de visite",
        to: "/confidentialite",
        hash: "statistiques",
      },
      {
        kind: "route",
        label: "8. Rapports d'erreurs techniques",
        to: "/confidentialite",
        hash: "erreurs",
      },
      {
        kind: "route",
        label: "9. Cookies et stockage",
        to: "/confidentialite",
        hash: "cookies",
      },
      {
        kind: "route",
        label: "10. Prestataires et services tiers",
        to: "/confidentialite",
        hash: "prestataires",
      },
      {
        kind: "route",
        label: "11. Partenariats et statistiques",
        to: "/confidentialite",
        hash: "partenariats",
      },
      {
        kind: "route",
        label: "12. Destinataires et transferts hors UE",
        to: "/confidentialite",
        hash: "transferts",
      },
      {
        kind: "route",
        label: "13. Sécurité et incidents",
        to: "/confidentialite",
        hash: "securite",
      },
      { kind: "route", label: "14. Vos droits", to: "/confidentialite", hash: "droits" },
      { kind: "route", label: "15. Mineurs", to: "/confidentialite", hash: "mineurs" },
      {
        kind: "route",
        label: "16. Réclamation auprès de la CNIL",
        to: "/confidentialite",
        hash: "cnil",
      },
      {
        kind: "route",
        label: "17. Modifications de cette politique",
        to: "/confidentialite",
        hash: "modifications",
      },
      {
        kind: "route",
        label: "18. Documents associés",
        to: "/confidentialite",
        hash: "documents-associes",
      },
    ],
  },
  {
    id: "conditions",
    group: "info",
    label: "Conditions d'utilisation",
    to: "/conditions",
    openLabel: "Ouvrir les conditions complètes",
    subItems: [
      {
        kind: "route",
        label: "1. Définitions et champ d'application",
        to: "/conditions",
        hash: "definitions",
      },
      {
        kind: "route",
        label: "2. Acceptation et capacité",
        to: "/conditions",
        hash: "acceptation",
      },
      { kind: "route", label: "3. Objet du Site", to: "/conditions", hash: "objet" },
      {
        kind: "route",
        label: "4. Accès au Site et gratuité",
        to: "/conditions",
        hash: "acces",
      },
      {
        kind: "route",
        label: "5. Utilisation des articles et du code",
        to: "/conditions",
        hash: "utilisation-code",
      },
      {
        kind: "route",
        label: "6. Fichiers consultables et téléchargeables",
        to: "/conditions",
        hash: "fichiers",
      },
      {
        kind: "route",
        label: "7. Publication d'un avis",
        to: "/conditions",
        hash: "publication-avis",
      },
      {
        kind: "route",
        label: "8. Engagements relatifs aux avis",
        to: "/conditions",
        hash: "engagements-avis",
      },
      {
        kind: "route",
        label: "9. Licence, gestion et suppression des avis",
        to: "/conditions",
        hash: "gestion-avis",
      },
      {
        kind: "route",
        label: "10. Propriété intellectuelle",
        to: "/conditions",
        hash: "propriete",
      },
      {
        kind: "route",
        label: "11. Partenariats et liens commerciaux",
        to: "/conditions",
        hash: "partenariats",
      },
      {
        kind: "route",
        label: "12. Liens et services tiers",
        to: "/conditions",
        hash: "liens-tiers",
      },
      {
        kind: "route",
        label: "13. Comportements interdits",
        to: "/conditions",
        hash: "interdits",
      },
      {
        kind: "route",
        label: "14. Responsabilité",
        to: "/conditions",
        hash: "responsabilite",
      },
      {
        kind: "route",
        label: "15. Données personnelles",
        to: "/conditions",
        hash: "donnees",
      },
      {
        kind: "route",
        label: "16. Modification des CGU",
        to: "/conditions",
        hash: "modification",
      },
      {
        kind: "route",
        label: "17. Nullité partielle et intégralité",
        to: "/conditions",
        hash: "nullite",
      },
      {
        kind: "route",
        label: "18. Droit applicable et litiges",
        to: "/conditions",
        hash: "litiges",
      },
      { kind: "route", label: "19. Contact", to: "/conditions", hash: "contact" },
    ],
  },
  {
    id: "droits-auteur",
    group: "info",
    label: "Droits d'auteur",
    to: "/droits-auteur",
    openLabel: "Ouvrir la page Droits d'auteur",
    subItems: [
      {
        kind: "route",
        label: "1. Titulaire des droits",
        to: "/droits-auteur",
        hash: "titulaire",
      },
      {
        kind: "route",
        label: "2. Absence de cession",
        to: "/droits-auteur",
        hash: "absence-cession",
      },
      {
        kind: "route",
        label: "3. Usages autorisés",
        to: "/droits-auteur",
        hash: "usages-autorises",
      },
      {
        kind: "route",
        label: "4. Usages interdits",
        to: "/droits-auteur",
        hash: "usages-interdits",
      },
      {
        kind: "route",
        label: "5. Réutilisation sur d'autres sites",
        to: "/droits-auteur",
        hash: "reutilisation",
      },
      {
        kind: "route",
        label: "6. Extraits de code",
        to: "/droits-auteur",
        hash: "extraits-code",
      },
      {
        kind: "route",
        label: "7. Fichiers téléchargeables",
        to: "/droits-auteur",
        hash: "fichiers",
      },
      {
        kind: "route",
        label: "8. Contenus de tiers et marques",
        to: "/droits-auteur",
        hash: "tiers",
      },
      { kind: "route", label: "9. Avis des lecteurs", to: "/droits-auteur", hash: "avis" },
      {
        kind: "route",
        label: "10. Extraction automatisée et IA",
        to: "/droits-auteur",
        hash: "extraction-ia",
      },
      {
        kind: "route",
        label: "11. Demande d'autorisation",
        to: "/droits-auteur",
        hash: "autorisation",
      },
      {
        kind: "route",
        label: "12. Signaler une atteinte",
        to: "/droits-auteur",
        hash: "signalement",
      },
      {
        kind: "route",
        label: "13. Examen et mesures possibles",
        to: "/droits-auteur",
        hash: "examen",
      },
      {
        kind: "route",
        label: "14. Sanctions et voies de droit",
        to: "/droits-auteur",
        hash: "sanctions",
      },
      {
        kind: "route",
        label: "15. Durée et portée territoriale",
        to: "/droits-auteur",
        hash: "duree",
      },
    ],
  },
  {
    id: "non-responsabilite",
    group: "info",
    label: "Clause de non-responsabilité",
    to: "/non-responsabilite",
    openLabel: "Ouvrir la clause complète",
    subItems: [
      {
        kind: "route",
        label: "1. Champ d'application",
        to: "/non-responsabilite",
        hash: "champ",
      },
      {
        kind: "route",
        label: "2. Contenus à titre informatif",
        to: "/non-responsabilite",
        hash: "informatif",
      },
      {
        kind: "route",
        label: "3. Opinions et indépendance",
        to: "/non-responsabilite",
        hash: "opinions",
      },
      {
        kind: "route",
        label: "4. Exactitude et actualité",
        to: "/non-responsabilite",
        hash: "exactitude",
      },
      {
        kind: "route",
        label: "5. Extraits de code et tests",
        to: "/non-responsabilite",
        hash: "code",
      },
      {
        kind: "route",
        label: "6. Fichiers et téléchargements",
        to: "/non-responsabilite",
        hash: "fichiers",
      },
      {
        kind: "route",
        label: "7. Liens et services externes",
        to: "/non-responsabilite",
        hash: "liens-externes",
      },
      {
        kind: "route",
        label: "8. Partenariats et contenus sponsorisés",
        to: "/non-responsabilite",
        hash: "partenariats",
      },
      {
        kind: "route",
        label: "9. Avis et notes des lecteurs",
        to: "/non-responsabilite",
        hash: "avis",
      },
      {
        kind: "route",
        label: "10. Disponibilité du Site",
        to: "/non-responsabilite",
        hash: "disponibilite",
      },
      {
        kind: "route",
        label: "11. Limitation de responsabilité",
        to: "/non-responsabilite",
        hash: "limitation",
      },
      {
        kind: "route",
        label: "12. Responsabilité de l'utilisateur",
        to: "/non-responsabilite",
        hash: "utilisateur",
      },
      {
        kind: "route",
        label: "13. Signaler une erreur",
        to: "/non-responsabilite",
        hash: "signalement",
      },
      {
        kind: "route",
        label: "14. Droit applicable et contact",
        to: "/non-responsabilite",
        hash: "droit-contact",
      },
    ],
  },
];

const exploreSections = menuSections.filter((s) => s.group === "explore");
const infoSections = menuSections.filter((s) => s.group === "info");

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const [selectedSectionId, setSelectedSectionId] = useState<MenuSectionId | null>(null);
  const pathname = useRouterState({ select: (state) => state.location.pathname });

  const { data: liveCategories = [] } = useQuery({
    ...categoriesQuery(),
    enabled: open,
  });

  const selectedSection = selectedSectionId
    ? (menuSections.find((s) => s.id === selectedSectionId) ?? null)
    : null;

  const displayedSubItems: MenuSubItem[] = selectedSection
    ? selectedSection.id === "categories" && liveCategories.length > 0
      ? [
          ...selectedSection.subItems.slice(0, 1),
          ...liveCategories.map((cat): MenuSubItem => ({
            kind: "category",
            label: cat.name,
            slug: cat.slug,
          })),
          ...selectedSection.subItems.slice(1),
        ]
      : selectedSection.subItems
    : [];

  const handleOpenChange = (nextOpen: boolean) => {
    setOpen(nextOpen);
    if (!nextOpen) {
      setSelectedSectionId(null);
    }
  };

  const closeMenu = () => {
    setOpen(false);
    setSelectedSectionId(null);
  };

  const isSectionActive = (section: MenuSection) => {
    if (section.to === "/") return pathname === "/";
    if (section.to === "/categories") {
      return pathname === "/categories" || pathname.startsWith("/categorie/");
    }
    return pathname === section.to;
  };

  const renderSectionButton = (section: MenuSection) => {
    const active = isSectionActive(section);
    return (
      <DropdownMenuItem
        key={section.id}
        onSelect={(event) => {
          event.preventDefault();
          setSelectedSectionId(section.id);
        }}
        className="flex cursor-pointer items-center justify-between gap-2 rounded-none px-3 py-2.5 text-sm"
      >
        <span className={active ? "font-medium text-primary" : "text-foreground"}>
          {section.label}
        </span>
        <ChevronRight aria-hidden="true" className="h-4 w-4 shrink-0 text-muted-foreground" />
      </DropdownMenuItem>
    );
  };

  const renderSubItem = (item: MenuSubItem, index: number) => {
    const itemClass =
      "cursor-pointer rounded-none px-3 py-2.5 text-sm leading-snug text-foreground/90 whitespace-normal";

    if (item.kind === "href") {
      return (
        <DropdownMenuItem key={`${item.href}-${index}`} asChild className={itemClass}>
          <a href={item.href} onClick={closeMenu}>
            {item.label}
          </a>
        </DropdownMenuItem>
      );
    }

    if (item.kind === "category") {
      return (
        <DropdownMenuItem key={`cat-${item.slug}`} asChild className={itemClass}>
          <Link to="/categorie/$slug" params={{ slug: item.slug }} onClick={closeMenu}>
            {item.label}
          </Link>
        </DropdownMenuItem>
      );
    }

    return (
      <DropdownMenuItem key={`${item.to}-${item.hash ?? index}`} asChild className={itemClass}>
        <Link to={item.to} hash={item.hash} onClick={closeMenu}>
          {item.label}
        </Link>
      </DropdownMenuItem>
    );
  };

  return (
    <header className="border-b border-border bg-background">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 pt-[max(0.875rem,env(safe-area-inset-top))] pr-[max(1rem,env(safe-area-inset-right))] pb-3.5 pl-[max(1rem,env(safe-area-inset-left))] sm:grid sm:grid-cols-[1fr_auto_1fr] sm:gap-4 sm:py-5 sm:pr-[max(1.5rem,env(safe-area-inset-right))] sm:pl-[max(1.5rem,env(safe-area-inset-left))]">
        <Link
          to="/"
          className="inline-flex min-w-0 items-center gap-2 justify-self-start whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary sm:gap-2.5"
          aria-label="Codeblog — Retour à l'accueil du magazine"
        >
          <BlogMark className="h-7 w-7 shrink-0 sm:h-8 sm:w-8" />
          <span className="font-serif text-xl tracking-tight text-foreground sm:text-3xl">
            Code<span className="text-primary">blog</span>
          </span>
        </Link>

        <DropdownMenu open={open} onOpenChange={handleOpenChange}>
          <DropdownMenuTrigger asChild>
            <Button
              id="site-header-menu-trigger"
              variant="outline"
              size="sm"
              className="shrink-0 rounded-none border-border px-3 whitespace-nowrap sm:px-4"
              aria-label="Ouvrir le menu"
            >
              <MenuIcon aria-hidden="true" />
              <span>Menu</span>
              <ChevronDown aria-hidden="true" className="text-muted-foreground" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="center"
            collisionPadding={16}
            sideOffset={10}
            className="w-80 max-w-[calc(100vw-2rem)] rounded-none p-0"
          >
            {!selectedSection ? (
              <div className="max-h-[min(75dvh,32rem)] overflow-y-auto overscroll-contain p-2">
                <DropdownMenuLabel className="px-3 py-2 text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                  Explorer le blog
                </DropdownMenuLabel>
                {exploreSections.map(renderSectionButton)}
                <DropdownMenuSeparator className="my-2" />
                <DropdownMenuLabel className="px-3 py-2 text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                  Informations
                </DropdownMenuLabel>
                {infoSections.map(renderSectionButton)}
              </div>
            ) : (
              <div>
                <div className="border-b border-border bg-muted/40 p-2">
                  <button
                    type="button"
                    onClick={() => setSelectedSectionId(null)}
                    className="flex w-full cursor-pointer items-center gap-1.5 rounded-none px-2.5 py-2 text-left text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-primary"
                  >
                    <ChevronLeft aria-hidden="true" className="h-4 w-4 shrink-0" />
                    <span>Retour au menu</span>
                  </button>
                  <p className="px-2.5 pt-1 pb-1 font-serif text-lg leading-tight text-foreground">
                    {selectedSection.label}
                  </p>
                </div>

                <div className="max-h-[min(62dvh,24rem)] overflow-y-auto overscroll-contain p-2">
                  <DropdownMenuLabel className="px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                    Sous-titres
                  </DropdownMenuLabel>
                  {displayedSubItems.map(renderSubItem)}
                  <DropdownMenuSeparator className="my-2" />
                  <DropdownMenuItem
                    asChild
                    className="flex cursor-pointer items-center justify-between gap-2 rounded-none px-3 py-2.5 text-sm font-medium text-primary"
                  >
                    <Link to={selectedSection.to} onClick={closeMenu}>
                      <span>{selectedSection.openLabel}</span>
                      <ArrowRight aria-hidden="true" className="h-4 w-4 shrink-0" />
                    </Link>
                  </DropdownMenuItem>
                </div>
              </div>
            )}
          </DropdownMenuContent>
        </DropdownMenu>

        <div className="hidden justify-self-end sm:block" aria-hidden="true" />
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-border bg-background sm:mt-24">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 pt-8 pr-[max(1rem,env(safe-area-inset-right))] pb-[max(2rem,env(safe-area-inset-bottom))] pl-[max(1rem,env(safe-area-inset-left))] text-sm text-muted-foreground sm:py-10 sm:pr-[max(1.5rem,env(safe-area-inset-right))] sm:pb-[max(2.5rem,env(safe-area-inset-bottom))] sm:pl-[max(1.5rem,env(safe-area-inset-left))] md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-3">
          <BlogMark className="h-6 w-6 shrink-0" />
          <div>
            <p className="font-medium text-foreground">
              © <span suppressHydrationWarning>{new Date().getFullYear()}</span> Codeblog — Magazine
              numérique
            </p>
            <p className="text-xs text-muted-foreground">
              Articles éditoriaux, guides techniques et ressources sur le code.{" "}
              <a
                href={`mailto:${CONTACT_EMAIL}`}
                className="break-all text-primary hover:underline"
              >
                {CONTACT_EMAIL}
              </a>
            </p>
          </div>
        </div>
        <nav
          aria-label="Navigation pied de page"
          className="flex flex-wrap gap-x-5 gap-y-2.5 sm:gap-x-6"
        >
          <Link to="/categories" className="hover:text-primary">
            Catégories
          </Link>
          <Link to="/redaction" className="hover:text-primary">
            La rédaction
          </Link>
          <Link to="/abonnement" className="hover:text-primary">
            S'abonner
          </Link>
          <Link to="/partenariats" className="hover:text-primary">
            Partenariats
          </Link>
          <Link to="/politique-adhesion" className="hover:text-primary">
            Politique d'adhésion
          </Link>
          <Link to="/confidentialite" className="hover:text-primary">
            Confidentialité
          </Link>
          <Link to="/conditions" className="hover:text-primary">
            Conditions d'utilisation
          </Link>
          <Link to="/droits-auteur" className="hover:text-primary">
            Droits d'auteur
          </Link>
          <Link to="/non-responsabilite" className="hover:text-primary">
            Non-responsabilité
          </Link>
          <a href="/rss.xml" className="hover:text-primary">
            Flux RSS
          </a>
        </nav>
      </div>
    </footer>
  );
}

export function Page({ children }: { children: ReactNode }) {
  return (
    <main className="mx-auto w-full min-w-0 max-w-6xl flex-1 py-8 pr-[max(1rem,env(safe-area-inset-right))] pl-[max(1rem,env(safe-area-inset-left))] sm:py-12 sm:pr-[max(1.5rem,env(safe-area-inset-right))] sm:pl-[max(1.5rem,env(safe-area-inset-left))]">
      {children}
    </main>
  );
}

export function Prose({
  title,
  breadcrumbs,
  children,
}: {
  title: string;
  breadcrumbs?: BreadcrumbItem[];
  children: ReactNode;
}) {
  return (
    <main className="mx-auto w-full min-w-0 max-w-2xl flex-1 py-10 pr-[max(1rem,env(safe-area-inset-right))] pl-[max(1rem,env(safe-area-inset-left))] sm:py-16 sm:pr-[max(1.5rem,env(safe-area-inset-right))] sm:pl-[max(1.5rem,env(safe-area-inset-left))]">
      {breadcrumbs && (
        <div className="mb-6">
          <Breadcrumbs items={breadcrumbs} />
        </div>
      )}
      <h1 className="font-serif text-3xl leading-tight text-foreground break-words sm:text-4xl md:text-5xl">
        {title}
      </h1>
      <div className="mt-8 space-y-5 text-base leading-relaxed text-foreground/85 break-words sm:mt-10 sm:text-lg [&_h2]:mt-8 [&_h2]:scroll-mt-8 sm:[&_h2]:mt-10 [&_h2]:font-serif [&_h2]:text-xl sm:[&_h2]:text-2xl [&_h2]:text-foreground">
        {children}
      </div>
    </main>
  );
}
