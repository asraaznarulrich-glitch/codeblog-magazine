import { useEffect, useState } from "react";

export function ShareLinks({ title }: { title: string }) {
  const [url, setUrl] = useState("");
  const [copied, setCopied] = useState(false);
  useEffect(() => setUrl(window.location.href), []);
  const u = encodeURIComponent(url);
  const t = encodeURIComponent(title);
  const links = [
    { name: "X", href: `https://twitter.com/intent/tweet?url=${u}&text=${t}` },
    { name: "Facebook", href: `https://www.facebook.com/sharer/sharer.php?u=${u}` },
    { name: "LinkedIn", href: `https://www.linkedin.com/sharing/share-offsite/?url=${u}` },
    { name: "WhatsApp", href: `https://wa.me/?text=${t}%20${u}` },
  ];
  return (
    <div className="flex flex-wrap items-center gap-3 text-sm">
      <span className="font-semibold text-foreground">Partager :</span>
      {links.map((l) => (
        <a
          key={l.name}
          href={l.href}
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-full border border-border px-4 py-1.5 text-muted-foreground hover:border-primary hover:text-primary"
        >
          {l.name}
        </a>
      ))}
      <button
        onClick={() => {
          void navigator.clipboard.writeText(url);
          setCopied(true);
        }}
        className="rounded-full border border-border px-4 py-1.5 text-muted-foreground hover:border-primary hover:text-primary"
      >
        {copied ? "Lien copié" : "Copier le lien"}
      </button>
    </div>
  );
}
