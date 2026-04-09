import { BottomTabScreenProps, useBottomTabBarHeight } from '@react-navigation/bottom-tabs';
import { useIsFocused } from '@react-navigation/native';
import React, { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import LanguageToggle from '../components/LanguageToggle';
import PrivacyInfoCard from '../components/PrivacyInfoCard';
import StatsCard from '../components/StatsCard';
import { APP_COLORS, APP_LAYOUT } from '../constants/config';
import { useDatabase } from '../hooks/useDatabase';
import { useI18n } from '../i18n/i18n';
import { isFaceModuleAvailable } from '../native/FaceModule';
import type { RootTabParamList } from '../navigation/AppNavigator';
import { getLastScanTime, getFaceCount } from '../repositories/faceRepository';
import { getPhotoCount } from '../repositories/photoRepository';
import { timeAgo } from '../utils/dates';

type Props = BottomTabScreenProps<RootTabParamList, 'Home'>;

export default function HomeScreen({ navigation }: Props) {
  const { t } = useI18n();
  const { isReady } = useDatabase();
  const isFocused = useIsFocused();
  const nativeFaceReady = isFaceModuleAvailable();
  const tabBarHeight = useBottomTabBarHeight();
  const [photoCount, setPhotoCount] = useState(0);
  const [faceCount, setFaceCount] = useState(0);
  const [lastScanTime, setLastScanTime] = useState<string | null>(null);

  useEffect(() => {
    async function loadStats() {
      if (!isReady) {
        return;
      }

      const [photos, faces, lastScan] = await Promise.all([
        getPhotoCount(),
        getFaceCount(),
        getLastScanTime(),
      ]);

      setPhotoCount(photos);
      setFaceCount(faces);
      setLastScanTime(lastScan);
    }

    if (isFocused) {
      void loadStats();
    }
  }, [isFocused, isReady]);

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={[styles.content, { paddingBottom: APP_LAYOUT.screenPadding + tabBarHeight }]}
    >
      <View style={styles.header}>
        <View style={styles.titleGroup}>
          <Text style={styles.title}>{t.home.title}</Text>
          <Text style={styles.subtitle}>{t.appName}</Text>
        </View>
        <LanguageToggle />
      </View>

      <PrivacyInfoCard />

      {!nativeFaceReady ? (
        <View style={styles.noticeCard}>
          <Text style={styles.noticeTitle}>{t.compatibility.expoGoTitle}</Text>
          <Text style={styles.noticeText}>{t.compatibility.expoGoDescription}</Text>
        </View>
      ) : null}

      <View style={styles.statsRow}>
        <StatsCard label={t.home.photos} value={photoCount} />
        <StatsCard label={t.home.faces} value={faceCount} accentColor={APP_COLORS.secondary} />
      </View>

      <View style={styles.lastScanCard}>
        <Text style={styles.lastScanLabel}>{t.home.lastScan}</Text>
        <Text style={styles.lastScanValue}>
          {lastScanTime ? timeAgo(lastScanTime, t.time) : '-'}
        </Text>
      </View>

      <View style={styles.actions}>
        <Pressable style={styles.primaryButton} onPress={() => navigation.navigate('Index')}>
          <Text style={styles.primaryButtonText}>{t.home.indexPhotos}</Text>
        </Pressable>
        <Pressable
          style={[styles.primaryButton, styles.secondaryButton]}
          onPress={() => navigation.navigate('Search')}
        >
          <Text style={styles.primaryButtonText}>{t.home.searchFaces}</Text>
        </Pressable>
        <Pressable style={styles.outlineButton} onPress={() => navigation.navigate('Database')}>
          <Text style={styles.outlineButtonText}>{t.home.manageDb}</Text>
        </Pressable>
      </View>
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
    gap: 18,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  titleGroup: {
    gap: 4,
  },
  title: {
    color: APP_COLORS.textPrimary,
    fontSize: 32,
    fontWeight: '800',
    letterSpacing: 0.3,
  },
  subtitle: {
    color: APP_COLORS.textMuted,
    fontSize: 13,
    fontWeight: '600',
  },
  statsRow: {
    flexDirection: 'row',
    gap: 12,
  },
  lastScanCard: {
    backgroundColor: APP_COLORS.surface,
    borderRadius: APP_LAYOUT.cardRadius,
    padding: 16,
    borderWidth: 1,
    borderColor: APP_COLORS.border,
    gap: 6,
  },
  lastScanLabel: {
    color: APP_COLORS.textSecondary,
    fontSize: 13,
    fontWeight: '600',
  },
  lastScanValue: {
    color: APP_COLORS.textPrimary,
    fontSize: 20,
    fontWeight: '700',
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
  actions: {
    gap: 10,
  },
  primaryButton: {
    backgroundColor: APP_COLORS.accent,
    borderRadius: APP_LAYOUT.buttonRadius,
    paddingVertical: 16,
    paddingHorizontal: 18,
    alignItems: 'center',
  },
  secondaryButton: {
    backgroundColor: APP_COLORS.secondary,
  },
  outlineButton: {
    backgroundColor: APP_COLORS.surface,
    borderRadius: APP_LAYOUT.buttonRadius,
    paddingVertical: 16,
    paddingHorizontal: 18,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: APP_COLORS.border,
  },
  primaryButtonText: {
    color: APP_COLORS.background,
    fontSize: 15,
    fontWeight: '700',
  },
  outlineButtonText: {
    color: APP_COLORS.textPrimary,
    fontSize: 15,
    fontWeight: '700',
  },
});
