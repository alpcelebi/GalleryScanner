import { useBottomTabBarHeight } from '@react-navigation/bottom-tabs';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useNavigation } from '@react-navigation/native';
import React from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import EmptyState from '../components/EmptyState';
import PhotoThumbnail from '../components/PhotoThumbnail';
import { APP_COLORS, APP_LAYOUT } from '../constants/config';
import { useSearch } from '../hooks/useSearch';
import { useI18n } from '../i18n/i18n';
import { isFaceModuleAvailable } from '../native/FaceModule';
import type { RootStackParamList } from '../navigation/AppNavigator';

export default function SearchScreen() {
  const { t } = useI18n();
  const nativeFaceReady = isFaceModuleAvailable();
  const tabBarHeight = useBottomTabBarHeight();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { selectedPhoto, progress, isSearching, selectPhoto, startSearch } = useSearch();

  const progressLabelMap = {
    detecting: t.search.detecting,
    embedding: t.search.embedding,
    comparing: t.search.comparing,
    done: t.done,
  } as const;

  async function handleSelectPhoto() {
    try {
      await selectPhoto();
    } catch {
      Alert.alert(t.error, t.error);
    }
  }

  async function handleSearch() {
    if (!selectedPhoto) {
      Alert.alert(t.warning, t.search.noPhoto);
      return;
    }

    if (!nativeFaceReady) {
      Alert.alert(t.warning, t.compatibility.nativeFeatureRequired);
      return;
    }

    try {
      const results = await startSearch();
      if (!results.length) {
        Alert.alert(
          t.warning,
          progress?.message === 'noFaceDetected' ? t.search.noFaceDetected : t.search.noResults
        );
        return;
      }

      navigation.navigate('Results', { results });
    } catch {
      Alert.alert(t.error, t.error);
    }
  }

  const progressLabel =
    progress && progress.message in progressLabelMap
      ? progressLabelMap[progress.message as keyof typeof progressLabelMap]
      : isSearching
        ? t.search.searching
        : null;

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={[styles.content, { paddingBottom: APP_LAYOUT.screenPadding + tabBarHeight }]}
    >
      <Text style={styles.title}>{t.search.title}</Text>

      <Pressable style={styles.selectButton} onPress={handleSelectPhoto}>
        <Text style={styles.selectButtonText}>{t.search.selectPhoto}</Text>
      </Pressable>

      {!nativeFaceReady ? (
        <View style={styles.noticeCard}>
          <Text style={styles.noticeTitle}>{t.compatibility.expoGoTitle}</Text>
          <Text style={styles.noticeText}>{t.compatibility.expoGoDescription}</Text>
        </View>
      ) : null}

      {selectedPhoto ? (
        <View style={styles.previewCard}>
          <Text style={styles.previewLabel}>{t.search.selectedPhoto}</Text>
          <PhotoThumbnail uri={selectedPhoto.uri} size={200} />
        </View>
      ) : (
        <EmptyState message={t.search.noPhoto} />
      )}

      <Pressable
        disabled={isSearching || !nativeFaceReady}
        style={[styles.searchButton, (isSearching || !nativeFaceReady) && styles.buttonDisabled]}
        onPress={handleSearch}
      >
        <Text style={styles.searchButtonText}>
          {isSearching ? t.search.searching : t.search.findSimilar}
        </Text>
      </Pressable>

      {progressLabel ? (
        <View style={styles.statusCard}>
          <Text style={styles.statusText}>{progressLabel}</Text>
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
  title: {
    color: APP_COLORS.textPrimary,
    fontSize: 28,
    fontWeight: '800',
  },
  selectButton: {
    backgroundColor: APP_COLORS.surface,
    borderRadius: APP_LAYOUT.buttonRadius,
    paddingVertical: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: APP_COLORS.border,
  },
  selectButtonText: {
    color: APP_COLORS.textPrimary,
    fontSize: 15,
    fontWeight: '700',
  },
  previewCard: {
    backgroundColor: APP_COLORS.surface,
    borderRadius: APP_LAYOUT.cardRadius,
    borderWidth: 1,
    borderColor: APP_COLORS.border,
    padding: 18,
    alignItems: 'center',
    gap: 12,
  },
  previewLabel: {
    color: APP_COLORS.textSecondary,
    fontSize: 13,
    fontWeight: '600',
  },
  searchButton: {
    backgroundColor: APP_COLORS.secondary,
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
  searchButtonText: {
    color: APP_COLORS.background,
    fontSize: 15,
    fontWeight: '700',
  },
  statusCard: {
    backgroundColor: APP_COLORS.surface,
    borderRadius: APP_LAYOUT.cardRadius,
    borderWidth: 1,
    borderColor: APP_COLORS.border,
    padding: 16,
  },
  statusText: {
    color: APP_COLORS.accent,
    fontSize: 14,
    fontWeight: '600',
  },
});
