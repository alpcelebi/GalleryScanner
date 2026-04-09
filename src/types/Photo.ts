export interface Photo {
  id: number;
  uri: string;
  hash?: string | null;
  width?: number | null;
  height?: number | null;
  scannedAt: string;
}
