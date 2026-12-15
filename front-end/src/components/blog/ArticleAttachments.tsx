import {
  Download,
  FileArchive,
  FileAudio,
  FileText,
  FileVideo,
  Image as ImageIcon,
} from "lucide-react";
import { formatFileSize, type ArticleAttachment } from "@backend/articles";
import { sanitizeSafeUrl } from "@backend/sanitize";

function AttachmentIcon({ type }: { type: ArticleAttachment["file_type"] }) {
  switch (type) {
    case "pdf":
      return <FileText aria-hidden="true" className="h-4 w-4 text-primary" />;
    case "audio":
      return <FileAudio aria-hidden="true" className="h-4 w-4 text-primary" />;
    case "video":
      return <FileVideo aria-hidden="true" className="h-4 w-4 text-primary" />;
    case "image":
      return <ImageIcon aria-hidden="true" className="h-4 w-4 text-primary" />;
    default:
      return <FileArchive aria-hidden="true" className="h-4 w-4 text-primary" />;
  }
}

export function ArticleAttachments({ attachments }: { attachments: ArticleAttachment[] }) {
  if (attachments.length === 0) return null;

  return (
    <section
      aria-labelledby="attachments-heading"
      className="mx-auto mt-14 max-w-2xl border-t border-border px-6 pt-10"
    >
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">
        Ressources associées
      </p>
      <h2 id="attachments-heading" className="mt-2 font-serif text-3xl text-foreground">
        Fichiers consultables et téléchargeables
      </h2>

      <div className="mt-6 space-y-6">
        {attachments.map((file) => {
          const safeUrl = sanitizeSafeUrl(file.file_url);
          if (!safeUrl) return null;
          const sizeLabel = formatFileSize(file.size_bytes);

          return (
            <div key={file.id} className="border border-border bg-background p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <AttachmentIcon type={file.file_type} />
                  <div>
                    <h3 className="font-medium text-foreground">{file.title}</h3>
                    <p className="text-xs uppercase tracking-wider text-muted-foreground">
                      {file.file_type}
                      {sizeLabel ? ` · ${sizeLabel}` : ""}
                    </p>
                  </div>
                </div>

                <a
                  href={safeUrl}
                  download={file.title}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 border border-border px-3.5 py-2 text-xs font-medium text-foreground transition-colors hover:border-primary hover:text-primary"
                >
                  <Download aria-hidden="true" className="h-3.5 w-3.5" />
                  Télécharger
                </a>
              </div>

              {file.file_type === "audio" && (
                <audio controls preload="metadata" src={safeUrl} className="mt-4 w-full" />
              )}

              {file.file_type === "video" && (
                <video
                  controls
                  preload="metadata"
                  src={safeUrl}
                  className="mt-4 aspect-video w-full border border-border bg-black"
                />
              )}

              {file.file_type === "image" && (
                <img
                  src={safeUrl}
                  alt={file.title}
                  loading="lazy"
                  className="mt-4 max-h-96 w-full border border-border object-contain"
                />
              )}

              {file.file_type === "pdf" && (
                <div className="mt-4">
                  <a
                    href={safeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs font-medium text-primary hover:underline"
                  >
                    Ouvrir l'aperçu PDF dans un nouvel onglet
                  </a>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
