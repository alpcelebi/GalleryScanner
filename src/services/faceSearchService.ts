import { APP_CONFIG } from '../constants/config';
import { getAllFacesWithPhotoUri, insertSearchHistory } from '../repositories/faceRepository';
import { detectFaces, createEmbedding } from '../native/FaceModule';
import { SearchResult } from '../types/SearchResult';
import { cosineSimilarity, normalizeEmbedding } from './similarityService';

export interface SearchProgress {
  status: 'detecting' | 'embedding' | 'comparing' | 'done' | 'error';
  message: 'detecting' | 'embedding' | 'comparing' | 'done' | 'noFaceDetected' | string;
}

export async function searchSimilarFaces(
  photoUri: string,
  onProgress?: (progress: SearchProgress) => void
): Promise<SearchResult[]> {
  try {
    onProgress?.({ status: 'detecting', message: 'detecting' });
    const detectedFaces = await detectFaces(photoUri);

    if (!detectedFaces.length) {
      onProgress?.({ status: 'error', message: 'noFaceDetected' });
      return [];
    }

    const queryFaces = detectedFaces
      .slice()
      .sort((left, right) => right.width * right.height - left.width * left.height)
      .slice(0, APP_CONFIG.MAX_QUERY_FACES);

    if (!queryFaces.length) {
      onProgress?.({ status: 'error', message: 'noFaceDetected' });
      return [];
    }

    onProgress?.({ status: 'embedding', message: 'embedding' });
    const queryEmbeddings = await Promise.all(
      queryFaces.map(async (queryFace) => {
        const rawEmbedding = await createEmbedding(photoUri, {
          x: queryFace.x,
          y: queryFace.y,
          width: queryFace.width,
          height: queryFace.height,
        });

        return normalizeEmbedding(rawEmbedding);
      })
    );

    onProgress?.({ status: 'comparing', message: 'comparing' });
    const storedFaces = await getAllFacesWithPhotoUri();

    const bestResultByPhoto = new Map<number, SearchResult>();

    for (const face of storedFaces) {
      const storedEmbedding = Array.isArray(face.embedding)
        ? face.embedding
        : Array.from(face.embedding);

      let bestSimilarityScore = -1;

      for (const queryEmbedding of queryEmbeddings) {
        const similarityScore = cosineSimilarity(queryEmbedding, storedEmbedding);
        if (similarityScore > bestSimilarityScore) {
          bestSimilarityScore = similarityScore;
        }
      }

      if (bestSimilarityScore < APP_CONFIG.SIMILARITY_THRESHOLD) {
        continue;
      }

      const existing = bestResultByPhoto.get(face.photoId);
      if (!existing || bestSimilarityScore > existing.similarityScore) {
        bestResultByPhoto.set(face.photoId, {
          faceId: face.id,
          photoId: face.photoId,
          photoUri: face.photoUri,
          similarityScore: bestSimilarityScore,
          thumbnailUri: face.thumbnailUri,
        });
      }
    }

    const results = Array.from(bestResultByPhoto.values())
      .map<SearchResult>((result) => ({
        ...result,
        similarityScore: Math.round(result.similarityScore * 10000) / 10000,
      }))
      .sort((left, right) => right.similarityScore - left.similarityScore)
      .slice(0, APP_CONFIG.MAX_SEARCH_RESULTS);

    await insertSearchHistory(photoUri, results.length);
    onProgress?.({ status: 'done', message: 'done' });
    return results;
  } catch (error) {
    const message = error instanceof Error ? error.message : 'UNKNOWN_SEARCH_ERROR';
    onProgress?.({ status: 'error', message });
    throw error;
  }
}
