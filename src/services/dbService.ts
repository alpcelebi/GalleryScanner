import * as SQLite from 'expo-sqlite';

import { APP_CONFIG } from '../constants/config';

let db: SQLite.SQLiteDatabase | null = null;
let dbPromise: Promise<SQLite.SQLiteDatabase> | null = null;

export async function getDatabase(): Promise<SQLite.SQLiteDatabase> {
  if (db) {
    return db;
  }

  if (!dbPromise) {
    dbPromise = initializeDatabase();
  }

  db = await dbPromise;
  return db;
}

async function initializeDatabase(): Promise<SQLite.SQLiteDatabase> {
  const database = await SQLite.openDatabaseAsync(APP_CONFIG.DB_NAME);
  await database.execAsync('PRAGMA journal_mode = WAL;');
  await database.execAsync('PRAGMA foreign_keys = ON;');
  await createTables(database);
  return database;
}

async function createTables(database: SQLite.SQLiteDatabase): Promise<void> {
  await database.execAsync(`
    CREATE TABLE IF NOT EXISTS photos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      uri TEXT NOT NULL UNIQUE,
      hash TEXT,
      width INTEGER,
      height INTEGER,
      scanned_at TEXT NOT NULL
    );
  `);

  await database.execAsync(`
    CREATE TABLE IF NOT EXISTS faces (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      photo_id INTEGER NOT NULL,
      x REAL NOT NULL,
      y REAL NOT NULL,
      w REAL NOT NULL,
      h REAL NOT NULL,
      embedding BLOB NOT NULL,
      thumbnail_uri TEXT,
      created_at TEXT NOT NULL,
      FOREIGN KEY (photo_id) REFERENCES photos(id) ON DELETE CASCADE
    );
  `);

  await database.execAsync(`
    CREATE TABLE IF NOT EXISTS search_history (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      query_photo_uri TEXT NOT NULL,
      result_count INTEGER NOT NULL,
      searched_at TEXT NOT NULL
    );
  `);

  await database.execAsync('CREATE INDEX IF NOT EXISTS idx_faces_photo_id ON faces(photo_id);');
  await database.execAsync('CREATE INDEX IF NOT EXISTS idx_photos_uri ON photos(uri);');
}

export async function clearAllData(): Promise<void> {
  const database = await getDatabase();
  await database.execAsync('DELETE FROM search_history;');
  await database.execAsync('DELETE FROM faces;');
  await database.execAsync('DELETE FROM photos;');
}

export async function closeDatabase(): Promise<void> {
  if (db) {
    await db.closeAsync();
  }

  db = null;
  dbPromise = null;
}
