import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { APP_COLORS, APP_LAYOUT } from '../constants/config';
import { useI18n } from '../i18n/i18n';

export default function PrivacyInfoCard() {
  const { t } = useI18n();

  return (
    <View style={styles.card}>
      <Text style={styles.title}>{t.home.privacyTitle}</Text>
      <Text style={styles.line}>{t.home.privacyLine1}</Text>
      <Text style={styles.line}>{t.home.privacyLine2}</Text>
      <Text style={styles.line}>{t.home.privacyLine3}</Text>
      <Text style={styles.line}>{t.home.privacyLine4}</Text>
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
    gap: 8,
  },
  title: {
    color: APP_COLORS.accent,
    fontSize: 16,
    fontWeight: '700',
  },
  line: {
    color: APP_COLORS.textSecondary,
    fontSize: 13,
    lineHeight: 19,
  },
});
