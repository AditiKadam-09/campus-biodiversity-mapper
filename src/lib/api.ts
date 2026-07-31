import { supabase, SUPABASE_URL, SUPABASE_ANON_KEY } from "./supabase";
import type { IdentifyResult } from "@/types";

export async function identifyPlant(file: File): Promise<IdentifyResult> {
  const form = new FormData();
  form.append("image", file);

  const res = await fetch(`${SUPABASE_URL}/functions/v1/identify-plant`, {
    method: "POST",
    headers: { Authorization: `Bearer ${SUPABASE_ANON_KEY}` },
    body: form,
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(data?.error ?? `Identification failed (${res.status}).`);
  }
  if (data.error) {
    throw new Error(data.error);
  }
  return {
    commonName: data.commonName,
    scientificName: data.scientificName,
    confidence: data.confidence,
  };
}

export async function describePlant(
  scientificName: string,
  commonName: string
): Promise<string> {
  const res = await fetch(`${SUPABASE_URL}/functions/v1/plant-description`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ scientificName, commonName }),
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(data?.error ?? `Description failed (${res.status}).`);
  }
  if (data.error) {
    throw new Error(data.error);
  }
  return data.description as string;
}

export async function uploadPlantPhoto(file: File): Promise<string> {
  const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
  const path = `${crypto.randomUUID()}.${ext}`;

  const { error } = await supabase.storage
    .from("plant-photos")
    .upload(path, file, { contentType: file.type, upsert: false });

  if (error) {
    throw new Error(`Photo upload failed: ${error.message}`);
  }

  const { data } = supabase.storage.from("plant-photos").getPublicUrl(path);
  return data.publicUrl;
}
export async function deletePlant(plant: { id: string; image_url: string }): Promise<void> {
  // Remove the row from the database
  const { error } = await supabase.from("plants").delete().eq("id", plant.id);
  if (error) {
    throw new Error(`Failed to delete plant: ${error.message}`);
  }

  // Also remove the photo from storage, so we don't leave orphaned files behind
  const fileName = plant.image_url.split("/").pop();
  if (fileName) {
    await supabase.storage.from("plant-photos").remove([fileName]);
    // Not throwing on storage errors here — the DB record is already gone,
    // which is what matters most to the user.
  }
}