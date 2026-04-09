import { useBottomTabBarHeight } from '@react-navigation/bottom-tabs';
import React from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import EmptyState from '../components/EmptyState';
import PhotoThumbnail from '../components/PhotoThumbnail';
import ProgressIndicator from '../components/ProgressIndicator';
import { APP_COLORS, APP_LAYOUT } from '../constants/config';
import { useIndexing } from '../hooks/useIndexing';
import { interpolate, useI18n } from '../i18n/i18n';
import { isFaceModuleAvailable } from '../native/FaceModule';
import {
  getPhotoAlbums,
  getPhotosFromAlbum,
  pickFilesFromSystem,
  PhotoAlbumSummary,
} from '../services/galleryService';

export default function IndexScreen() {
  const { t } = useI18n();
  const nativeFaceReady = isFaceModuleAvailable();
  const tabBarHeight = useBottomTabBarHeight();
  const { selectedPhotos, setSelectedPhotos, progress, result, setResult, isIndexing, selectPhotos, startIndexing } =
    useIndexing();
  const [albums, setAlbums] = React.useState<PhotoAlbumSummary[]>([]);
  const [isAlbumModalVisible, setIsAlbumModalVisible] = React.useState(false);
  const [isAlbumLoading, setIsAlbumLoading] = React.useState(false);
  const [isAlbumPhotosLoading, setIsAlbumPhotosLoading] = React.useState(false);
  const [selectedAlbum, setSelectedAlbum] = React.useState<PhotoAlbumSummary | null>(null);
  const [sourceLabel, setSourceLabel] = React.useState<string | null>(null);

  async function handleSelectPhotos() {
    try {
      const photos = await selectPhotos();
      if (photos.length) {
        setSelectedAlbum(null);
        setSourceLabel(null);
        setResult(null);
      }
    } catch {
      Alert.alert(t.error, t.error);
    }
  }

  async function handleSelectFiles() {
    try {
      const photos = await pickFilesFromSystem();
      if (photos.length) {
        setSelectedPhotos(photos);
        setSelectedAlbum(null);
        setSourceLabel(interpolate(t.index.filesSelected, { count: photos.length }));
        setResult(null);
      }
    } catch {
      Alert.alert(t.error, t.error);
    }
  }

  async function handleOpenAlbumPicker() {
    setIsAlbumLoading(true);
    try {
      const availableAlbums = await getPhotoAlbums();
      setAlbums(availableAlbums);

      if (!availableAlbums.length) {
        Alert.alert(t.warning, t.index.noFolders);
        return;
      }

      setIsAlbumModalVisible(true);
    } catch {
      Alert.alert(t.error, t.error);
    } finally {
      setIsAlbumLoading(false);
    }
  }

  async function handleSelectAlbum(album: PhotoAlbumSummary) {
    setIsAlbumModalVisible(false);
    setIsAlbumPhotosLoading(true);

    try {
      const photos = await getPhotosFromAlbum(album.id);
      setSelectedPhotos(photos);
      setSelectedAlbum(album);
      setSourceLabel(null);
      setResult(null);
    } catch {
      Alert.alert(t.error, t.error);
    } finally {
      setIsAlbumPhotosLoading(false);
    }
  }

  async function handleStartIndexing() {
    if (!selectedPhotos.length) {
      Alert.alert(t.warning, t.index.noPhotos);
      return;
    }

    if (!nativeFaceReady) {
      Alert.alert(t.warning, t.compatibility.nativeFeatureRequired);
      return;
    }

    try {
      await startIndexing();
    } catch {
      Alert.alert(t.error, t.error);
    }
  }

  const captionText = selectedAlbum
    ? interpolate(t.index.folderSelected, {
        name: selectedAlbum.title,
        count: selectedPhotos.length,
      })
    : sourceLabel ?? interpolate(t.index.photosSelected, { count: selectedPhotos.length });

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={[styles.content, { paddingBottom: APP_LAYOUT.screenPadding + tabBarHeight }]}
    >
      <View style={styles.header}>
        <Text style={styles.title}>{t.index.title}</Text>
        <Text style={styles.caption}>{captionText}</Text>
      </View>

      <View style={styles.sourceButtons}>
        <Pressable style={styles.sourceButton} onPress={handleSelectPhotos}>
          <Text style={styles.sourceButtonText}>{t.index.selectPhotos}</Text>
        </Pressable>
        <Pressable style={styles.sourceButton} onPress={handleOpenAlbumPicker}>
          {isAlbumLoading ? (
            <ActivityIndicator color={APP_COLORS.textPrimary} size="small" />
          ) : (
            <Text style={styles.sourceButtonText}>{t.index.selectFolder}</Text>
          )}
        </Pressable>
        <Pressable style={styles.sourceButton} onPress={handleSelectFiles}>
          <Text style={styles.sourceButtonText}>{t.index.selectFiles}</Text>
        </Pressable>
      </View>

      {!nativeFaceReady ? (
        <View style={styles.noticeCard}>
          <Text style={styles.noticeTitle}>{t.compatibility.expoGoTitle}</Text>
          <Text style={styles.noticeText}>{t.compatibility.expoGoDescription}</Text>
        </View>
      ) : null}

      {selectedPhotos.length ? (
        <View style={styles.thumbnailGrid}>
          {selectedPhotos.slice(0, 30).map((photo) => (
            <PhotoThumbnail key={photo.uri} uri={photo.uri} />
          ))}
          {selectedPhotos.length > 30 ? (
            <View style={styles.morePhotos}>
              <Text style={styles.morePhotosText}>+{selectedPhotos.length - 30}</Text>
            </View>
          ) : null}
        </View>
      ) : (
        <EmptyState message={t.index.noPhotos} />
      )}

      <Pressable
        disabled={isIndexing || !nativeFaceReady}
        style={[styles.startButton, (isIndexing || !nativeFaceReady) && styles.buttonDisabled]}
        onPress={handleStartIndexing}
      >
        <Text style={styles.startButtonText}>
          {isIndexing ? t.index.indexing : t.index.startIndexing}
        </Text>
      </Pressable>

      {progress ? (
        <ProgressIndicator
          current={progress.currentPhotoIndex}
          total={progress.totalPhotos}
          statusLabel={interpolate(t.index.processing, {
            current: progress.currentPhotoIndex,
            total: progress.totalPhotos,
          })}
          subLabel={interpolate(t.index.facesFound, { count: progress.facesFound })}
        />
      ) : null}

      {result ? (
        <View style={styles.summaryCard}>
          <Text style={styles.summaryTitle}>{t.index.complete}</Text>
          <Text style={styles.summaryLine}>
            {interpolate(t.index.photosProcessed, { count: result.totalPhotosProcessed })}
          </Text>
          <Text style={styles.summaryLine}>
            {interpolate(t.index.facesIndexed, { count: result.totalFacesIndexed })}
          </Text>
          <Text style={styles.summaryLine}>
            {interpolate(t.index.skipped, { count: result.skippedPhotos })}
          </Text>
          <Text style={styles.summaryLine}>
            {interpolate(t.index.errors, { count: result.errors.length })}
          </Text>
        </View>
      ) : null}

      <Modal
        transparent
        visible={isAlbumModalVisible}
        animationType="fade"
        onRequestClose={() => setIsAlbumModalVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{t.index.selectFolder}</Text>
              <Pressable onPress={() => setIsAlbumModalVisible(false)} style={styles.modalCloseButton}>
                <Text style={styles.modalCloseText}>{t.cancel}</Text>
              </Pressable>
            </View>
            <FlatList
              data={albums}
              keyExtractor={(item) => item.id}
              contentContainerStyle={styles.albumList}
              ItemSeparatorComponent={() => <View style={styles.albumSeparator} />}
              renderItem={({ item }) => (
                <Pressable style={styles.albumItem} onPress={() => void handleSelectAlbum(item)}>
                  <Text numberOfLines={1} style={styles.albumTitle}>
                    {item.title}
                  </Text>
                  <Text style={styles.albumCount}>{item.assetCount}</Text>
                </Pressable>
              )}
            />
          </View>
        </View>
      </Modal>

      {isAlbumPhotosLoading ? (
        <View style={styles.loadingCard}>
          <ActivityIndicator color={APP_COLORS.accent} />
          <Text style={styles.loadingText}>{t.index.loadingFolders}</Text>
        </View>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: APP_COLORS.background,
  },
  content: {
    padding: APP_LAYOUT.screenPadding,
    gap: 16,
  },
  header: {
    gap: 6,
  },
  title: {
    color: APP_COLORS.textPrimary,
    fontSize: 28,
    fontWeight: '800',
  },
  caption: {
    color: APP_COLORS.textSecondary,
    fontSize: 14,
  },
  sourceButtons: {
    flexDirection: 'row',
    gap: 10,
  },
  sourceButton: {
    flex: 1,
    backgroundColor: APP_COLORS.surface,
    borderRadius: APP_LAYOUT.buttonRadius,
    paddingVertical: 14,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: APP_COLORS.border,
  },
  sourceButtonText: {
    color: APP_COLORS.textPrimary,
    fontSize: 13,
    fontWeight: '700',
  },
  thumbnailGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  morePhotos: {
    width: 88,
    height: 88,
    borderRadius: 14,
    backgroundColor: APP_COLORS.surface,
    borderWidth: 1,
    borderColor: APP_COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  morePhotosText: {
    color: APP_COLORS.textSecondary,
    fontSize: 16,
    fontWeight: '700',
  },
  startButton: {
    backgroundColor: APP_COLORS.accent,
    borderRadius: APP_LAYOUT.buttonRadius,
    paddingVertical: 16,
    alignItems: 'center',
  },
  noticeCard: {
    backgroundColor: APP_COLORS.surface,
    borderRadius: APP_LAYOUT.cardRadius,
    padding: 16,
    borderWidth: 1,
    borderColor: APP_COLORS.warning,
    gap: 8,
  },
  noticeTitle: {
    color: APP_COLORS.warning,
    fontSize: 15,
    fontWeight: '700',
  },
  noticeText: {
    color: APP_COLORS.textSecondary,
    fontSize: 13,
    lineHeight: 20,
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  startButtonText: {
    color: APP_COLORS.background,
    fontSize: 15,
    fontWeight: '700',
  },
  summaryCard: {
    backgroundColor: APP_COLORS.surface,
    borderRadius: APP_LAYOUT.cardRadius,
    padding: 16,
    borderWidth: 1,
    borderColor: APP_COLORS.success,
    gap: 6,
  },
  summaryTitle: {
    color: APP_COLORS.success,
    fontSize: 17,
    fontWeight: '700',
    marginBottom: 4,
  },
  summaryLine: {
    color: APP_COLORS.textSecondary,
    fontSize: 14,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    padding: APP_LAYOUT.screenPadding,
  },
  modalCard: {
    maxHeight: '70%',
    backgroundColor: APP_COLORS.surfaceAlt,
    borderRadius: APP_LAYOUT.cardRadius,
    borderWidth: 1,
    borderColor: APP_COLORS.border,
    padding: 16,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  modalTitle: {
    color: APP_COLORS.textPrimary,
    fontSize: 17,
    fontWeight: '700',
  },
  modalCloseButton: {
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  modalCloseText: {
    color: APP_COLORS.accent,
    fontSize: 14,
    fontWeight: '600',
  },
  albumList: {
    paddingBottom: 4,
  },
  albumSeparator: {
    height: 8,
  },
  albumItem: {
    backgroundColor: APP_COLORS.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: APP_COLORS.border,
    paddingHorizontal: 14,
    paddingVertical: 14,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
  },
  albumTitle: {
    flex: 1,
    color: APP_COLORS.textPrimary,
    fontSize: 14,
    fontWeight: '600',
  },
  albumCount: {
    color: APP_COLORS.accent,
    fontSize: 14,
    fontWeight: '700',
  },
  loadingCard: {
    backgroundColor: APP_COLORS.surface,
    borderRadius: APP_LAYOUT.cardRadius,
    borderWidth: 1,
    borderColor: APP_COLORS.border,
    paddingVertical: 16,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  loadingText: {
    color: APP_COLORS.textSecondary,
    fontSize: 14,
    fontWeight: '600',
  },
});
