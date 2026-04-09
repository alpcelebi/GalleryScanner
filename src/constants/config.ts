export const APP_CONFIG = {
  SIMILARITY_THRESHOLD: 0.65,
  MAX_SEARCH_RESULTS: 20,
  MAX_QUERY_FACES: 5,
  EMBEDDING_DIMENSION: 128,
  FACE_INPUT_SIZE: 160,
  BATCH_SIZE: 5,
  INDEX_CONCURRENCY: 3,
  ALBUM_PAGE_SIZE: 200,
  THUMBNAIL_SIZE: 80,
  DB_NAME: 'facelocal.db',
  DEFAULT_LANGUAGE: 'tr' as const,
};

export const APP_COLORS = {
  background: '#0F1117',
  surface: '#1A1E2E',
  surfaceAlt: '#1F2435',
  accent: '#4ECDC4',
  secondary: '#45B7D1',
  textPrimary: '#F0F0F5',
  textSecondary: '#9197A6',
  textMuted: '#585F70',
  success: '#4CAF50',
  warning: '#FFB74D',
  danger: '#FF6B6B',
  border: '#2A3040',
};

export const APP_LAYOUT = {
  screenPadding: 20,
  cardRadius: 16,
  buttonRadius: 12,
};
