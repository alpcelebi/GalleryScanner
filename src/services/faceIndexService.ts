import { insertFace } from '../repositories/faceRepository';
import { getPhotoByUri, insertPhoto } from '../repositories/photoRepository';
import { detectAndCreateEmbeddings } from '../native/FaceModule';
import { normalizeEmbedding } from './similarityService';

export interface IndexProgress {
  currentPhotoIndex: number;
  totalPhotos: number;
  currentPhotoUri: string;
  facesFound: number;
  status: 'processing' | 'done' | 'error';
  error?: string;
}

export interface IndexResult {
  totalPhotosProcessed: number;
  totalFacesIndexed: number;
  skippedPhotos: number;
  errors: Array<{ uri: string; error: string }>;
}

async function processOnePhoto(
  photo: { uri: string; width?: number; height?: number },
  result: IndexResult
): Promise<number> {
  const existing = await getPhotoByUri(photo.uri);
  if (existing) {
    result.skippedPhotos += 1;
    return 0;
  }

  const facesWithEmbeddings = await detectAndCreateEmbeddings(photo.uri);
  const photoId = await insertPhoto(photo.uri, photo.width ?? null, photo.height ?? null);

  let indexedCount = 0;
  for (const face of facesWithEmbeddings) {
    try {
      const normalizedEmbedding = normalizeEmbedding(
        Array.isArray(face.embedding) ? face.embedding : Array.from(face.embedding)
      );

      await insertFace(
        photoId,
        {
          x: face.x,
          y: face.y,
          w: face.width,
          h: face.height,
        },
        normalizedEmbedding,
        null
      );

      indexedCount += 1;
    } catch (embeddingError) {
      console.error('[faceIndexService] Failed to insert face:', embeddingError);
    }
  }

  result.totalPhotosProcessed += 1;
  result.totalFacesIndexed += indexedCount;
  return facesWithEmbeddings.length;
}

export async function indexSelectedPhotos(
  photos: Array<{ uri: string; width?: number; height?: number }>,
  onProgress?: (progress: IndexProgress) => void
): Promise<IndexResult> {
  const result: IndexResult = {
    totalPhotosProcessed: 0,
    totalFacesIndexed: 0,
    skippedPhotos: 0,
    errors: [],
  };

  for (let index = 0; index < photos.length; index += 1) {
    const photo = photos[index];
    if (!photo) {
      continue;
    }

    onProgress?.({
      currentPhotoIndex: index + 1,
      totalPhotos: photos.length,
      currentPhotoUri: photo.uri,
      facesFound: 0,
      status: 'processing',
    });

    try {
      const facesFound = await processOnePhoto(photo, result);

      onProgress?.({
        currentPhotoIndex: index + 1,
        totalPhotos: photos.length,
        currentPhotoUri: photo.uri,
        facesFound,
        status: 'done',
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'UNKNOWN_INDEXING_ERROR';
      result.errors.push({ uri: photo.uri, error: message });

      onProgress?.({
        currentPhotoIndex: index + 1,
        totalPhotos: photos.length,
        currentPhotoUri: photo.uri,
        facesFound: 0,
        status: 'error',
        error: message,
      });
    }
  }

  return result;
}
