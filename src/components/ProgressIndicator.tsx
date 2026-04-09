import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { APP_COLORS, APP_LAYOUT } from '../constants/config';

interface ProgressIndicatorProps {
  current: number;
  total: number;
  statusLabel: string;
  subLabel?: string;
}

export default function ProgressIndicator({
  current,
  total,
  statusLabel,
  subLabel,
}: ProgressIndicatorProps) {
  const progress = total > 0 ? Math.min(current / total, 1) : 0;
  const percent = Math.round(progress * 100);

  return (
    <View style={styles.card}>
      <View style={styles.row}>
        <Text style={styles.statusLabel}>{statusLabel}</Text>
        <Text style={styles.progressText}>{percent}%</Text>
      </View>
      <View style={styles.track}>
        <View style={[styles.fill, { width: `${progress * 100}%` }]} />
      </View>
      {subLabel ? <Text style={styles.subLabel}>{subLabel}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: APP_COLORS.surface,
    borderRadius: APP_LAYOUT.cardRadius,
    padding: 16,
    borderWidth: 1,
    borderColor: APP_COLORS.border,
    gap: 10,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  statusLabel: {
    color: APP_COLORS.textPrimary,
    fontSize: 14,
    fontWeight: '600',
  },
  progressText: {
    color: APP_COLORS.accent,
    fontSize: 14,
    fontWeight: '700',
  },
  track: {
    height: 8,
    backgroundColor: APP_COLORS.surfaceAlt,
    borderRadius: 999,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    backgroundColor: APP_COLORS.accent,
    borderRadius: 999,
  },
  subLabel: {
    color: APP_COLORS.textSecondary,
    fontSize: 12,
  },
});
