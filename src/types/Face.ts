export interface Face {
  id: number;
  photoId: number;
  x: number;
  y: number;
  w: number;
  h: number;
  embedding: Float32Array | number[];
  thumbnailUri?: string | null;
  createdAt: string;
}
