import { createFileRoute } from "@tanstack/react-router";
import { Page } from "@/components/blog/Layout";
import { seo } from "@/lib/seo";
import { CONTACT_EMAIL } from "@/lib/site";

export const Route = createFileRoute("/partenariats")({
  head: () => ({ meta: seo("Partenariats", "Collaborer avec Codeblog : articles sponsorisés, tests d'outils, ressources et projets communs.") }),
  component: Partnerships,
});

const offers = [
  { t: "Articles sponsorisés", d: "Un article de fond consacré à votre outil, votre service ou votre technologie, clairement signalé comme partenariat." },
  { t: "Tests et revues", d: "Une prise en main honnête et détaillée de votre produit, avec ses points forts comme ses limites." },
  { t: "Ressources et fichiers", d: "Guides, modèles ou documents téléchargeables co-créés et proposés aux lecteurs." },
  { t: "Événements et formations", d: "Mise en avant d'un webinaire, d'une conférence ou d'une formation en lien avec le code." },
];

const principles = [
  "Tout contenu sponsorisé est identifié comme tel.",
  "L'avis exprimé reste libre et indépendant.",
  "Seuls les partenaires utiles aux lecteurs sont acceptés.",
  "Aucune donnée personnelle des lecteurs n'est transmise aux partenaires.",
];

function Partnerships() {
  return (
    <Page>
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">Collaborer</p>
      <h1 className="mt-2 max-w-3xl font-serif text-5xl leading-tight text-foreground md:text-6xl">Partenariats</h1>
      <p className="mt-6 max-w-2xl text-xl text-muted-foreground">Vous êtes une entreprise, un créateur d'outils ou un organisme de formation ? Codeblog s'associe à des projets qui apportent une vraie valeur à ses lecteurs.</p>
      <div className="mt-16 grid gap-px border border-border bg-border sm:grid-cols-2">
        {offers.map((o) => (
          <div key={o.t} className="bg-background p-8">
            <h2 className="font-serif text-2xl text-foreground">{o.t}</h2>
            <p className="mt-3 text-muted-foreground">{o.d}</p>
          </div>
        ))}
      </div>
      <section className="mt-20 grid gap-10 md:grid-cols-2">
        <div>
          <h2 className="font-serif text-3xl text-foreground">Nos engagements</h2>
          <ul className="mt-6 space-y-3">
            {principles.map((p) => <li key={p} className="border-l-2 border-primary pl-4 text-foreground/85">{p}</li>)}
          </ul>
        </div>
        <div className="bg-accent p-8">
          <h2 className="font-serif text-3xl text-foreground">Proposer un partenariat</h2>
          <p className="mt-4 text-foreground/85">Présentez votre projet, le format envisagé et votre calendrier. Une réponse vous sera apportée sous quelques jours.</p>
          <a href={`mailto:${CONTACT_EMAIL}?subject=Partenariat%20Codeblog`} className="mt-6 inline-block bg-primary px-6 py-3 font-medium text-primary-foreground hover:bg-primary/90">Nous écrire</a>
        </div>
      </section>
    </Page>
  );
}
