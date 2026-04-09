import { getDatabase } from '../services/dbService';
import { Face } from '../types/Face';
import { nowISO } from '../utils/dates';
import { blobToEmbedding, embeddingToBlob } from '../utils/embedding';

interface FaceRow {
  id: number;
  photo_id: number;
  x: number;
  y: number;
  w: number;
  h: number;
  embedding: Uint8Array | ArrayBuffer | number[];
  thumbnail_uri: string | null;
  created_at: string;
}

interface FaceWithPhotoUriRow extends FaceRow {
  photo_uri: string;
}

function parseEmbedding(raw: FaceRow['embedding']): number[] {
  if (Array.isArray(raw)) {
    return raw;
  }

  return blobToEmbedding(raw);
}

export async function insertFace(
  photoId: number,
  faceBox: { x: number; y: number; w: number; h: number },
  embedding: number[],
  thumbnailUri?: string | null
): Promise<number> {
  const db = await getDatabase();
  const blob = embeddingToBlob(embedding);
  const result = await db.runAsync(
    'INSERT INTO faces (photo_id, x, y, w, h, embedding, thumbnail_uri, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
    photoId,
    faceBox.x,
    faceBox.y,
    faceBox.w,
    faceBox.h,
    blob,
    thumbnailUri ?? null,
    nowISO()
  );

  return Number(result.lastInsertRowId);
}

export async function getAllFaces(): Promise<Face[]> {
  const db = await getDatabase();
  const rows = await db.getAllAsync<FaceRow>('SELECT * FROM faces ORDER BY created_at DESC');
  return rows.map(mapRowToFace);
}

export async function getAllFacesWithPhotoUri(): Promise<Array<Face & { photoUri: string }>> {
  const db = await getDatabase();
  const rows = await db.getAllAsync<FaceWithPhotoUriRow>(
    'SELECT f.*, p.uri AS photo_uri FROM faces f INNER JOIN photos p ON f.photo_id = p.id ORDER BY f.created_at DESC'
  );

  return rows.map((row) => ({
    ...mapRowToFace(row),
    photoUri: row.photo_uri,
  }));
}

export async function getFaceCount(): Promise<number> {
  const db = await getDatabase();
  const row = await db.getFirstAsync<{ count: number }>('SELECT COUNT(*) AS count FROM faces');
  return row?.count ?? 0;
}

export async function getFacesByPhotoId(photoId: number): Promise<Face[]> {
  const db = await getDatabase();
  const rows = await db.getAllAsync<FaceRow>('SELECT * FROM faces WHERE photo_id = ?', photoId);
  return rows.map(mapRowToFace);
}

export async function insertSearchHistory(queryPhotoUri: string, resultCount: number): Promise<void> {
  const db = await getDatabase();
  await db.runAsync(
    'INSERT INTO search_history (query_photo_uri, result_count, searched_at) VALUES (?, ?, ?)',
    queryPhotoUri,
    resultCount,
    nowISO()
  );
}

export async function getLastScanTime(): Promise<string | null> {
  const db = await getDatabase();
  const row = await db.getFirstAsync<{ scanned_at: string }>(
    'SELECT scanned_at FROM photos ORDER BY scanned_at DESC LIMIT 1'
  );
  return row?.scanned_at ?? null;
}

function mapRowToFace(row: FaceRow): Face {
  return {
    id: row.id,
    photoId: row.photo_id,
    x: row.x,
    y: row.y,
    w: row.w,
    h: row.h,
    embedding: parseEmbedding(row.embedding),
    thumbnailUri: row.thumbnail_uri,
    createdAt: row.created_at,
  };
}
