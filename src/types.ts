export interface Plant {
  id: string;
  common_name: string;
  scientific_name: string;
  confidence: number;
  image_url: string;
  description: string | null;
  lat: number;
  lng: number;
  added_at: string;
}

export type PlantInsert = Omit<Plant, "id" | "added_at">;

export interface IdentifyResult {
  commonName: string;
  scientificName: string;
  confidence: number;
}
