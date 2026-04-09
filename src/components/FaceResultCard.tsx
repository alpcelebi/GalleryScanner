import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import { APP_COLORS, APP_LAYOUT } from '../constants/config';
import { interpolate, useI18n } from '../i18n/i18n';
import { SearchResult } from '../types/SearchResult';
import { getFileNameFromUri } from '../utils/image';

interface FaceResultCardProps {
  result: SearchResult;
  onPress?: () => void;
}

export default function FaceResultCard({ result, onPress }: FaceResultCardProps) {
  const { t } = useI18n();
  const imageUri = result.thumbnailUri || result.photoUri;
  const score = Math.round(result.similarityScore * 100);
  const matchText = interpolate(t.results.match, { score });

  return (
    <Pressable style={styles.card} onPress={onPress}>
      {imageUri ? (
        <Image source={{ uri: imageUri }} style={styles.image} />
      ) : (
        <View style={[styles.image, styles.placeholder]}>
          <Text style={styles.placeholderText}>{t.results.noPreview}</Text>
        </View>
      )}
      <View style={styles.content}>
        <Text numberOfLines={1} style={styles.fileName}>
          {getFileNameFromUri(result.photoUri)}
        </Text>
        <Text style={styles.path} numberOfLines={2}>
          {result.photoUri}
        </Text>
        <View style={styles.matchRow}>
          <View style={[styles.scoreBadge, score >= 80 && styles.scoreBadgeHigh]}>
            <Text style={styles.scoreText}>{matchText}</Text>
          </View>
        </View>
        <Text style={styles.hint}>{t.results.openPreview}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    gap: 12,
    backgroundColor: APP_COLORS.surface,
    borderRadius: APP_LAYOUT.cardRadius,
    padding: 12,
    borderWidth: 1,
    borderColor: APP_COLORS.border,
  },
  image: {
    width: 80,
    height: 80,
    borderRadius: 12,
    backgroundColor: APP_COLORS.surfaceAlt,
  },
  placeholder: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
  placeholderText: {
    color: APP_COLORS.textMuted,
    fontSize: 11,
    textAlign: 'center',
  },
  content: {
    flex: 1,
    justifyContent: 'space-between',
    gap: 4,
  },
  fileName: {
    color: APP_COLORS.textPrimary,
    fontSize: 15,
    fontWeight: '700',
  },
  path: {
    color: APP_COLORS.textMuted,
    fontSize: 11,
    lineHeight: 16,
  },
  matchRow: {
    flexDirection: 'row',
  },
  scoreBadge: {
    backgroundColor: APP_COLORS.surfaceAlt,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  scoreBadgeHigh: {
    backgroundColor: 'rgba(78, 205, 196, 0.15)',
  },
  scoreText: {
    color: APP_COLORS.accent,
    fontSize: 13,
    fontWeight: '700',
  },
  hint: {
    color: APP_COLORS.textMuted,
    fontSize: 11,
    fontWeight: '600',
  },
});
