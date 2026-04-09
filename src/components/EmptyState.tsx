import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { APP_COLORS, APP_LAYOUT } from '../constants/config';

interface EmptyStateProps {
  message: string;
}

export default function EmptyState({ message }: EmptyStateProps) {
  return (
    <View style={styles.card}>
      <Text style={styles.message}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: APP_COLORS.surface,
    borderRadius: APP_LAYOUT.cardRadius,
    borderWidth: 1,
    borderColor: APP_COLORS.border,
    paddingVertical: 28,
    paddingHorizontal: 20,
    alignItems: 'center',
  },
  message: {
    color: APP_COLORS.textSecondary,
    fontSize: 13,
    lineHeight: 20,
    textAlign: 'center',
  },
});
