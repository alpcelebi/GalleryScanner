import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { APP_COLORS, APP_LAYOUT } from '../constants/config';

interface StatsCardProps {
  label: string;
  value: string | number;
  accentColor?: string;
}

export default function StatsCard({
  label,
  value,
  accentColor = APP_COLORS.accent,
}: StatsCardProps) {
  return (
    <View style={styles.card}>
      <Text style={styles.label}>{label}</Text>
      <Text style={[styles.value, { color: accentColor }]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    minHeight: 100,
    backgroundColor: APP_COLORS.surface,
    borderRadius: APP_LAYOUT.cardRadius,
    padding: 16,
    borderWidth: 1,
    borderColor: APP_COLORS.border,
    justifyContent: 'space-between',
  },
  label: {
    color: APP_COLORS.textSecondary,
    fontSize: 13,
    fontWeight: '600',
  },
  value: {
    fontSize: 28,
    fontWeight: '700',
  },
});
