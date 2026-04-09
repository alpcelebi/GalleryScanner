import { useState } from 'react';

import { pickSinglePhoto, SelectedPhoto } from '../services/galleryService';
import { SearchProgress, searchSimilarFaces } from '../services/faceSearchService';
import { SearchResult } from '../types/SearchResult';

export function useSearch() {
  const [selectedPhoto, setSelectedPhoto] = useState<SelectedPhoto | null>(null);
  const [progress, setProgress] = useState<SearchProgress | null>(null);
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  async function selectPhoto() {
    const photo = await pickSinglePhoto();
    setSelectedPhoto(photo);
    setResults([]);
    return photo;
  }

  async function startSearch() {
    if (!selectedPhoto) {
      return [];
    }

    setIsSearching(true);
    setResults([]);

    try {
      const searchResults = await searchSimilarFaces(selectedPhoto.uri, setProgress);
      setResults(searchResults);
      return searchResults;
    } finally {
      setIsSearching(false);
    }
  }

  return {
    selectedPhoto,
    setSelectedPhoto,
    progress,
    results,
    isSearching,
    selectPhoto,
    startSearch,
  };
}
