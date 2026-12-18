import { useQueryClient } from "@tanstack/react-query";
import { Mic, Square, Star, Trash2 } from "lucide-react";
import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { formatDate, isGmail, type ArticleReview } from "@backend/articles";
import { submitVoiceReview, submitWrittenReview } from "@backend/reviews";
import { sanitizeSafeUrl } from "@backend/sanitize";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

function StarDisplay({ rating }: { rating: number }) {
  return (
    <span className="inline-flex items-center gap-0.5" aria-label={`Note : ${rating} sur 5`}>
      {[1, 2, 3, 4, 5].map((value) => (
        <Star
          key={value}
          aria-hidden="true"
          className={`h-4 w-4 ${value <= rating ? "fill-primary text-primary" : "text-border"}`}
        />
      ))}
    </span>
  );
}

function formatDuration(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function ArticleReviews({
  articleId,
  reviews,
}: {
  articleId: string;
  reviews: ArticleReview[];
}) {
  const queryClient = useQueryClient();
  const [mode, setMode] = useState<"written" | "voice">("written");
  const [firstName, setFirstName] = useState("");
  const [gmail, setGmail] = useState("");
  const [rating, setRating] = useState(5);
  const [body, setBody] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const [recording, setRecording] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [recordedBlob, setRecordedBlob] = useState<Blob | null>(null);
  const [recordedPreviewUrl, setRecordedPreviewUrl] = useState<string | null>(null);

  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);
  const elapsedRef = useRef(0);

  const averageRating = useMemo(() => {
    if (reviews.length === 0) return null;
    const sum = reviews.reduce((acc, r) => acc + r.rating, 0);
    return (sum / reviews.length).toFixed(1);
  }, [reviews]);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
      streamRef.current?.getTracks().forEach((t) => t.stop());
      if (recordedPreviewUrl) URL.revokeObjectURL(recordedPreviewUrl);
    };
  }, [recordedPreviewUrl]);

  function clearRecordedAudio() {
    if (recordedPreviewUrl) URL.revokeObjectURL(recordedPreviewUrl);
    setRecordedBlob(null);
    setRecordedPreviewUrl(null);
    setElapsedSeconds(0);
    elapsedRef.current = 0;
  }

  async function startRecording() {
    setStatusMessage(null);
    if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
      setStatusMessage({
        type: "error",
        text: "L'enregistrement vocal n'est pas pris en charge par ce navigateur.",
      });
      return;
    }

    try {
      clearRecordedAudio();
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const recorder = new MediaRecorder(stream);
      recorderRef.current = recorder;
      chunksRef.current = [];
      elapsedRef.current = 0;
      setElapsedSeconds(0);

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };

      recorder.onstop = () => {
        if (timerRef.current) {
          window.clearInterval(timerRef.current);
          timerRef.current = null;
        }
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(chunksRef.current, { type: recorder.mimeType || "audio/webm" });
        setRecordedBlob(blob);
        setRecordedPreviewUrl(URL.createObjectURL(blob));
        setRecording(false);
      };

      recorder.start(250);
      setRecording(true);

      timerRef.current = window.setInterval(() => {
        elapsedRef.current += 1;
        setElapsedSeconds(elapsedRef.current);
        if (elapsedRef.current >= 300) {
          recorder.stop();
        }
      }, 1000);
    } catch {
      setStatusMessage({
        type: "error",
        text: "Accès au microphone refusé ou indisponible.",
      });
    }
  }

  function stopRecording() {
    if (recorderRef.current && recorderRef.current.state !== "inactive") {
      recorderRef.current.stop();
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setStatusMessage(null);

    if (!isGmail(gmail)) {
      setStatusMessage({
        type: "error",
        text: "Seules les adresses Gmail valides (@gmail.com) sont acceptées.",
      });
      return;
    }

    setSubmitting(true);
    let result: { error: string | null };

    if (mode === "written") {
      result = await submitWrittenReview({
        articleId,
        firstName,
        gmail,
        rating,
        body,
      });
    } else {
      if (!recordedBlob) {
        setSubmitting(false);
        setStatusMessage({
          type: "error",
          text: "Enregistrez un message vocal entre 10 secondes et 5 minutes avant de publier.",
        });
        return;
      }
      result = await submitVoiceReview({
        articleId,
        firstName,
        gmail,
        rating,
        audioBlob: recordedBlob,
        durationSeconds: elapsedSeconds,
      });
    }

    setSubmitting(false);

    if (result.error) {
      setStatusMessage({ type: "error", text: result.error });
      return;
    }

    setBody("");
    clearRecordedAudio();
    setStatusMessage({
      type: "success",
      text: "Merci ! Votre avis a été publié.",
    });
    await queryClient.invalidateQueries({ queryKey: ["article-reviews", articleId] });
  }

  return (
    <section
      aria-labelledby="reviews-heading"
      className="mx-auto mt-14 max-w-2xl border-t border-border px-4 pt-10 sm:mt-16 sm:px-6 sm:pt-12"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">
            Retours des lecteurs
          </p>
          <h2 id="reviews-heading" className="mt-2 font-serif text-2xl text-foreground sm:text-3xl">
            Avis ({reviews.length})
          </h2>
        </div>
        {averageRating && (
          <div className="flex items-center gap-2 text-sm tabular-nums">
            <StarDisplay rating={Math.round(Number(averageRating))} />
            <strong className="text-foreground">{averageRating} / 5</strong>
          </div>
        )}
      </div>

      <form onSubmit={handleSubmit} className="mt-8 border border-border p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-4">
          <p className="font-serif text-xl text-foreground">Laisser un avis</p>
          <div className="flex flex-wrap border border-border">
            <button
              type="button"
              onClick={() => setMode("written")}
              className={`px-3 py-1.5 text-xs font-medium ${
                mode === "written"
                  ? "bg-primary text-primary-foreground"
                  : "bg-background text-muted-foreground hover:text-foreground"
              }`}
            >
              Avis écrit
            </button>
            <button
              type="button"
              onClick={() => setMode("voice")}
              className={`px-3 py-1.5 text-xs font-medium ${
                mode === "voice"
                  ? "bg-primary text-primary-foreground"
                  : "bg-background text-muted-foreground hover:text-foreground"
              }`}
            >
              Avis vocal (10 s – 5 min)
            </button>
          </div>
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="rev-firstname">Prénom affiché</Label>
            <Input
              id="rev-firstname"
              required
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              placeholder="Ex. Camille"
              className="rounded-none"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="rev-gmail">Adresse Gmail (non affichée)</Label>
            <Input
              id="rev-gmail"
              type="email"
              required
              value={gmail}
              onChange={(e) => setGmail(e.target.value)}
              placeholder="prenom@gmail.com"
              className="rounded-none"
            />
          </div>
        </div>

        <div className="mt-4">
          <span className="block text-sm font-medium text-foreground">Votre note</span>
          <div className="mt-2 flex items-center gap-1.5" role="radiogroup" aria-label="Note">
            {[1, 2, 3, 4, 5].map((value) => (
              <button
                key={value}
                type="button"
                role="radio"
                aria-checked={rating === value}
                aria-label={`${value} étoile${value > 1 ? "s" : ""}`}
                onClick={() => setRating(value)}
                className="p-1 focus-visible:outline-2 focus-visible:outline-primary"
              >
                <Star
                  aria-hidden="true"
                  className={`h-6 w-6 transition-colors ${
                    value <= rating ? "fill-primary text-primary" : "text-border"
                  }`}
                />
              </button>
            ))}
          </div>
        </div>

        {mode === "written" ? (
          <div className="mt-4 space-y-1.5">
            <Label htmlFor="rev-body">Votre commentaire</Label>
            <Textarea
              id="rev-body"
              rows={4}
              required
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="Partagez votre retour constructif sur cet article..."
              className="rounded-none"
            />
          </div>
        ) : (
          <div className="mt-4 space-y-3 border border-border bg-muted/30 p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-sm tabular-nums">
                {recording ? (
                  <Button
                    type="button"
                    variant="destructive"
                    size="sm"
                    onClick={stopRecording}
                    className="rounded-none"
                  >
                    <Square aria-hidden="true" />
                    Arrêter ({formatDuration(elapsedSeconds)})
                  </Button>
                ) : (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => void startRecording()}
                    className="rounded-none bg-background"
                  >
                    <Mic aria-hidden="true" />
                    {recordedBlob ? "Réenregistrer" : "Démarrer l'enregistrement"}
                  </Button>
                )}
                <span className="text-xs text-muted-foreground">
                  {recording
                    ? elapsedSeconds < 10
                      ? `Minimum 10 s (${10 - elapsedSeconds} s restantes)`
                      : "Enregistrement valide"
                    : recordedBlob
                      ? `Durée : ${formatDuration(elapsedSeconds)}`
                      : "Durée requise : 10 s à 5 min"}
                </span>
              </div>

              {recordedBlob && !recording && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={clearRecordedAudio}
                  className="rounded-none text-destructive"
                >
                  <Trash2 aria-hidden="true" />
                  Effacer
                </Button>
              )}
            </div>

            {recordedPreviewUrl && (
              <audio controls src={recordedPreviewUrl} className="w-full max-w-full min-w-0" />
            )}
          </div>
        )}

        {statusMessage && (
          <p
            role={statusMessage.type === "error" ? "alert" : "status"}
            className={`mt-4 border px-3.5 py-2.5 text-sm ${
              statusMessage.type === "success"
                ? "border-primary/40 bg-accent text-foreground"
                : "border-destructive/40 bg-destructive/5 text-destructive"
            }`}
          >
            {statusMessage.text}
          </p>
        )}

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-muted-foreground">
            Réservé aux 15 ans et plus. Votre adresse Gmail n'est jamais affichée publiquement.
          </p>
          <Button type="submit" disabled={submitting || recording} className="rounded-none">
            {submitting ? "Publication..." : "Publier l'avis"}
          </Button>
        </div>
      </form>

      <div className="mt-10 space-y-6">
        {reviews.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            Soyez le premier lecteur à partager votre avis sur cet article.
          </p>
        ) : (
          reviews.map((review) => {
            const safeAudio = sanitizeSafeUrl(review.audio_url);
            return (
              <article key={review.id} className="min-w-0 border-b border-border pb-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex min-w-0 flex-wrap items-center gap-3">
                    <strong className="font-medium text-foreground break-words">
                      {review.author_first_name}
                    </strong>
                    <StarDisplay rating={review.rating} />
                  </div>
                  <time dateTime={review.created_at} className="text-xs text-muted-foreground">
                    {formatDate(review.created_at)}
                  </time>
                </div>

                {review.body && (
                  <p className="mt-3 text-base leading-relaxed text-foreground/85 break-words">
                    {review.body}
                  </p>
                )}

                {safeAudio && (
                  <div className="mt-3 min-w-0">
                    <audio
                      controls
                      preload="metadata"
                      src={safeAudio}
                      className="w-full max-w-full min-w-0"
                    />
                  </div>
                )}

                {review.author_reply && (
                  <div className="mt-4 border-l-2 border-primary bg-accent/50 py-3 pr-4 pl-4">
                    <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">
                      Réponse de la rédaction
                    </p>
                    <p className="mt-1 text-sm leading-relaxed text-foreground/90 break-words">
                      {review.author_reply}
                    </p>
                  </div>
                )}
              </article>
            );
          })
        )}
      </div>
    </section>
  );
}
