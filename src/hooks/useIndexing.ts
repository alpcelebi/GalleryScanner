import { useState } from 'react';

import { indexSelectedPhotos, IndexProgress, IndexResult } from '../services/faceIndexService';
import { pickPhotosFromGallery, SelectedPhoto } from '../services/galleryService';

export function useIndexing() {
  const [selectedPhotos, setSelectedPhotos] = useState<SelectedPhoto[]>([]);
  const [progress, setProgress] = useState<IndexProgress | null>(null);
  const [result, setResult] = useState<IndexResult | null>(null);
  const [isIndexing, setIsIndexing] = useState(false);

  async function selectPhotos() {
    const photos = await pickPhotosFromGallery();
    setSelectedPhotos(photos);
    setResult(null);
    return photos;
  }

  async function startIndexing() {
    setIsIndexing(true);
    setResult(null);

    try {
      const indexingResult = await indexSelectedPhotos(selectedPhotos, setProgress);
      setResult(indexingResult);
      return indexingResult;
    } finally {
      setIsIndexing(false);
    }
  }

  return {
    selectedPhotos,
    setSelectedPhotos,
    progress,
    result,
    setResult,
    isIndexing,
    selectPhotos,
    startIndexing,
  };
}
