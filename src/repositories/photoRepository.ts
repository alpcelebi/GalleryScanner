import { getDatabase } from '../services/dbService';
import { Photo } from '../types/Photo';
import { nowISO } from '../utils/dates';

interface PhotoRow {
  id: number;
  uri: string;
  hash: string | null;
  width: number | null;
  height: number | null;
  scanned_at: string;
}

export async function insertPhoto(
  uri: string,
  width?: number | null,
  height?: number | null,
  hash?: string | null
): Promise<number> {
  const existing = await getPhotoByUri(uri);
  if (existing) {
    return existing.id;
  }

  const db = await getDatabase();
  const result = await db.runAsync(
    'INSERT INTO photos (uri, hash, width, height, scanned_at) VALUES (?, ?, ?, ?, ?)',
    uri,
    hash ?? null,
    width ?? null,
    height ?? null,
    nowISO()
  );

  return Number(result.lastInsertRowId);
}

export async function getPhotoByUri(uri: string): Promise<Photo | null> {
  const db = await getDatabase();
  const row = await db.getFirstAsync<PhotoRow>('SELECT * FROM photos WHERE uri = ?', uri);
  return row ? mapRowToPhoto(row) : null;
}

export async function getPhotoById(id: number): Promise<Photo | null> {
  const db = await getDatabase();
  const row = await db.getFirstAsync<PhotoRow>('SELECT * FROM photos WHERE id = ?', id);
  return row ? mapRowToPhoto(row) : null;
}

export async function getAllPhotos(): Promise<Photo[]> {
  const db = await getDatabase();
  const rows = await db.getAllAsync<PhotoRow>('SELECT * FROM photos ORDER BY scanned_at DESC');
  return rows.map(mapRowToPhoto);
}

export async function getPhotoCount(): Promise<number> {
  const db = await getDatabase();
  const row = await db.getFirstAsync<{ count: number }>('SELECT COUNT(*) AS count FROM photos');
  return row?.count ?? 0;
}

export async function deleteAllPhotos(): Promise<void> {
  const db = await getDatabase();
  await db.execAsync('DELETE FROM faces;');
  await db.execAsync('DELETE FROM photos;');
  await db.execAsync('DELETE FROM search_history;');
}

function mapRowToPhoto(row: PhotoRow): Photo {
  return {
    id: row.id,
    uri: row.uri,
    hash: row.hash,
    width: row.width,
    height: row.height,
    scannedAt: row.scanned_at,
  };
}
