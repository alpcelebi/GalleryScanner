export interface SearchResult {
  faceId: number;
  photoId: number;
  photoUri: string;
  similarityScore: number;
  thumbnailUri?: string | null;
}
