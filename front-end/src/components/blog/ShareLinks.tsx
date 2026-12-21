import { useEffect, useState } from "react";

export function ShareLinks({ title }: { title: string }) {
  const [url, setUrl] = useState("");
  const [copied, setCopied] = useState(false);
  useEffect(() => setUrl(window.location.href), []);

  async function handleCopy() {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url);
      } else {
        const input = document.createElement("input");
        input.value = url;
        document.body.appendChild(input);
        input.select();
        document.execCommand("copy");
        document.body.removeChild(input);
      }
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  }

  const u = encodeURIComponent(url);
  const t = encodeURIComponent(title);
  const links = [
    { name: "X", href: `https://twitter.com/intent/tweet?url=${u}&text=${t}` },
    { name: "Facebook", href: `https://www.facebook.com/sharer/sharer.php?u=${u}` },
    { name: "LinkedIn", href: `https://www.linkedin.com/sharing/share-offsite/?url=${u}` },
    { name: "WhatsApp", href: `https://wa.me/?text=${t}%20${u}` },
  ];
  return (
    <div className="flex flex-wrap items-center gap-2.5 text-sm sm:gap-3">
      <span className="font-semibold text-foreground">Partager :</span>
      {links.map((l) => (
        <a
          key={l.name}
          href={l.href}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-10 items-center rounded-full border border-border px-4 py-2 whitespace-nowrap text-muted-foreground transition-colors hover:border-primary hover:text-primary sm:min-h-0 sm:py-1.5"
        >
          {l.name}
        </a>
      ))}
      <button
        type="button"
        onClick={() => void handleCopy()}
        className="inline-flex min-h-10 items-center rounded-full border border-border px-4 py-2 whitespace-nowrap text-muted-foreground transition-colors hover:border-primary hover:text-primary sm:min-h-0 sm:py-1.5"
      >
        {copied ? "Lien copié" : "Copier le lien"}
      </button>
    </div>
  );
}
