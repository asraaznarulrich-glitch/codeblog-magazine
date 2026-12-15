import { isGmail } from "./articles";
import { supabase } from "./supabase";

export type SubmitWrittenReviewInput = {
  articleId: string;
  firstName: string;
  gmail: string;
  rating: number;
  body: string;
};

export type SubmitVoiceReviewInput = {
  articleId: string;
  firstName: string;
  gmail: string;
  rating: number;
  audioBlob: Blob;
  durationSeconds: number;
};

function validateCommon(firstName: string, gmail: string, rating: number): string | null {
  const cleanName = firstName.trim();
  if (!cleanName || cleanName.length > 80) {
    return "Indiquez votre prénom (1 à 80 caractères).";
  }
  if (!isGmail(gmail)) {
    return "Seules les adresses Gmail valides (@gmail.com) sont acceptées.";
  }
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return "Sélectionnez une note entre 1 et 5 étoiles.";
  }
  return null;
}

export async function submitWrittenReview(
  input: SubmitWrittenReviewInput,
): Promise<{ error: string | null }> {
  const commonError = validateCommon(input.firstName, input.gmail, input.rating);
  if (commonError) return { error: commonError };

  const cleanBody = input.body.trim();
  if (cleanBody.length < 5) {
    return { error: "Votre avis écrit doit contenir au moins 5 caractères." };
  }

  const { error } = await supabase.from("article_reviews").insert({
    article_id: input.articleId,
    author_first_name: input.firstName.trim(),
    gmail: input.gmail.trim().toLowerCase(),
    rating: input.rating,
    body: cleanBody,
  });

  if (error) {
    return { error: error.message || "Impossible de publier votre avis pour le moment." };
  }
  return { error: null };
}

export async function submitVoiceReview(
  input: SubmitVoiceReviewInput,
): Promise<{ error: string | null }> {
  const commonError = validateCommon(input.firstName, input.gmail, input.rating);
  if (commonError) return { error: commonError };

  const duration = Math.round(input.durationSeconds);
  if (duration < 10 || duration > 300) {
    return {
      error: "Un message vocal doit durer entre 10 secondes et 5 minutes.",
    };
  }
  if (input.audioBlob.size === 0 || input.audioBlob.size > 15 * 1024 * 1024) {
    return { error: "L'enregistrement audio est vide ou dépasse 15 Mo." };
  }

  const ext = input.audioBlob.type.includes("mp4")
    ? "m4a"
    : input.audioBlob.type.includes("ogg")
      ? "ogg"
      : "webm";
  const path = `reviews/${input.articleId}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;

  const { error: uploadError } = await supabase.storage
    .from("blog-media")
    .upload(path, input.audioBlob, {
      contentType: input.audioBlob.type || "audio/webm",
      cacheControl: "31536000",
      upsert: false,
    });

  if (uploadError) {
    return {
      error: `Impossible d'envoyer l'audio : ${uploadError.message}`,
    };
  }

  const { data: urlData } = supabase.storage.from("blog-media").getPublicUrl(path);

  const { error } = await supabase.from("article_reviews").insert({
    article_id: input.articleId,
    author_first_name: input.firstName.trim(),
    gmail: input.gmail.trim().toLowerCase(),
    rating: input.rating,
    audio_url: urlData.publicUrl,
    audio_duration_seconds: duration,
  });

  if (error) {
    return { error: error.message || "Impossible de publier votre avis vocal pour le moment." };
  }
  return { error: null };
}
