import * as DocumentPicker from 'expo-document-picker';
import * as ImagePicker from 'expo-image-picker';
import * as MediaLibrary from 'expo-media-library';

import { APP_CONFIG } from '../constants/config';
import { isValidImageUri } from '../utils/image';

export interface SelectedPhoto {
  uri: string;
  width: number;
  height: number;
}

export interface PhotoAlbumSummary {
  id: string;
  title: string;
  assetCount: number;
}

function mapAssetToPhoto(asset: ImagePicker.ImagePickerAsset): SelectedPhoto {
  return {
    uri: asset.uri,
    width: asset.width ?? 0,
    height: asset.height ?? 0,
  };
}

async function ensureMediaLibraryPermission() {
  const permission = await MediaLibrary.requestPermissionsAsync(false, ['photo']);
  if (!permission.granted) {
    throw new Error('GALLERY_PERMISSION_DENIED');
  }
}

export async function pickPhotosFromGallery(): Promise<SelectedPhoto[]> {
  const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!permission.granted) {
    throw new Error('GALLERY_PERMISSION_DENIED');
  }

  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ImagePicker.MediaTypeOptions.Images,
    allowsMultipleSelection: true,
    quality: 1,
    selectionLimit: 0,
    orderedSelection: true,
  });

  if (result.canceled || !result.assets?.length) {
    return [];
  }

  return result.assets.map(mapAssetToPhoto);
}

export async function pickSinglePhoto(): Promise<SelectedPhoto | null> {
  const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!permission.granted) {
    throw new Error('GALLERY_PERMISSION_DENIED');
  }

  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ImagePicker.MediaTypeOptions.Images,
    allowsMultipleSelection: false,
    quality: 1,
  });

  if (result.canceled || !result.assets?.length) {
    return null;
  }

  const asset = result.assets[0];
  return asset ? mapAssetToPhoto(asset) : null;
}

export async function pickFilesFromSystem(): Promise<SelectedPhoto[]> {
  const result = await DocumentPicker.getDocumentAsync({
    type: 'image/*',
    multiple: true,
    copyToCacheDirectory: true,
  });

  if (result.canceled || !result.assets?.length) {
    return [];
  }

  return result.assets.map((asset) => ({
    uri: asset.uri,
    width: 0,
    height: 0,
  }));
}

export async function getPhotoAlbums(): Promise<PhotoAlbumSummary[]> {
  await ensureMediaLibraryPermission();

  const albums = await MediaLibrary.getAlbumsAsync({
    includeSmartAlbums: false,
  });

  return albums
    .filter((album) => album.assetCount > 0)
    .map((album) => ({
      id: album.id,
      title: album.title,
      assetCount: album.assetCount,
    }))
    .sort((left, right) => {
      if (right.assetCount !== left.assetCount) {
        return right.assetCount - left.assetCount;
      }

      return left.title.localeCompare(right.title);
    });
}

export async function getPhotosFromAlbum(albumId: string): Promise<SelectedPhoto[]> {
  await ensureMediaLibraryPermission();

  const selectedPhotos: SelectedPhoto[] = [];
  let after: string | undefined;

  do {
    const page = await MediaLibrary.getAssetsAsync({
      album: albumId,
      mediaType: MediaLibrary.MediaType.photo,
      first: APP_CONFIG.ALBUM_PAGE_SIZE,
      after,
      sortBy: [[MediaLibrary.SortBy.creationTime, false]],
    });

    selectedPhotos.push(
      ...page.assets
        .filter((asset) => isValidImageUri(asset.uri))
        .map((asset) => ({
          uri: asset.uri,
          width: asset.width,
          height: asset.height,
        }))
    );

    after = page.hasNextPage ? page.endCursor : undefined;
  } while (after);

  return selectedPhotos;
}
