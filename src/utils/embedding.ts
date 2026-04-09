function toUint8Array(blob: Uint8Array | ArrayBuffer): Uint8Array {
  return blob instanceof Uint8Array ? blob : new Uint8Array(blob);
}

export function embeddingToBlob(embedding: number[]): Uint8Array {
  const float32 = new Float32Array(embedding);
  return new Uint8Array(float32.buffer.slice(0));
}

export function blobToEmbedding(blob: Uint8Array | ArrayBuffer): number[] {
  const bytes = toUint8Array(blob);
  const view = new Float32Array(bytes.buffer, bytes.byteOffset, Math.floor(bytes.byteLength / 4));
  return Array.from(view);
}
