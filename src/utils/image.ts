export function getFileNameFromUri(uri: string): string {
  const normalized = uri.replace(/\\/g, '/');
  const parts = normalized.split('/');
  return parts[parts.length - 1] || 'unknown';
}

export function isValidImageUri(uri: string): boolean {
  if (!uri || typeof uri !== 'string') {
    return false;
  }

  return uri.startsWith('file://') || uri.startsWith('content://') || uri.startsWith('ph://');
}
