import { useBottomTabBarHeight } from '@react-navigation/bottom-tabs';
import { useIsFocused } from '@react-navigation/native';
import React, { useEffect, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import StatsCard from '../components/StatsCard';
import { APP_COLORS, APP_LAYOUT } from '../constants/config';
import { useI18n } from '../i18n/i18n';
import { getFaceCount } from '../repositories/faceRepository';
import { getPhotoCount } from '../repositories/photoRepository';
import { clearAllData } from '../services/dbService';

export default function DatabaseScreen() {
  const { t } = useI18n();
  const isFocused = useIsFocused();
  const tabBarHeight = useBottomTabBarHeight();
  const [photoCount, setPhotoCount] = useState(0);
  const [faceCount, setFaceCount] = useState(0);

  useEffect(() => {
    async function loadStats() {
      const [photos, faces] = await Promise.all([getPhotoCount(), getFaceCount()]);
      setPhotoCount(photos);
      setFaceCount(faces);
    }

    if (isFocused) {
      void loadStats();
    }
  }, [isFocused]);

  function handleClearDatabase() {
    Alert.alert(t.warning, t.database.clearWarning, [
      {
        text: t.cancel,
        style: 'cancel',
      },
      {
        text: t.database.deleteAll,
        style: 'destructive',
        onPress: async () => {
          try {
            await clearAllData();
            setPhotoCount(0);
            setFaceCount(0);
            Alert.alert(t.done, t.database.cleared);
          } catch {
            Alert.alert(t.error, t.error);
          }
        },
      },
    ]);
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={[styles.content, { paddingBottom: APP_LAYOUT.screenPadding + tabBarHeight }]}
    >
      <Text style={styles.title}>{t.database.overview}</Text>

      <View style={styles.statsRow}>
        <StatsCard label={t.database.indexedPhotos} value={photoCount} />
        <StatsCard label={t.database.storedFaces} value={faceCount} accentColor={APP_COLORS.secondary} />
      </View>

      <View style={styles.warningCard}>
        <Text style={styles.warningText}>{t.database.clearWarning}</Text>
      </View>

      <Pressable style={styles.deleteButton} onPress={handleClearDatabase}>
        <Text style={styles.deleteButtonText}>{t.database.clearAll}</Text>
      </Pressable>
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
  statsRow: {
    flexDirection: 'row',
    gap: 12,
  },
  warningCard: {
    backgroundColor: APP_COLORS.surface,
    borderRadius: APP_LAYOUT.cardRadius,
    padding: 16,
    borderWidth: 1,
    borderColor: APP_COLORS.border,
  },
  warningText: {
    color: APP_COLORS.textSecondary,
    fontSize: 13,
    lineHeight: 20,
  },
  deleteButton: {
    backgroundColor: APP_COLORS.danger,
    borderRadius: APP_LAYOUT.buttonRadius,
    paddingVertical: 16,
    alignItems: 'center',
  },
  deleteButtonText: {
    color: APP_COLORS.textPrimary,
    fontSize: 15,
    fontWeight: '700',
  },
});
