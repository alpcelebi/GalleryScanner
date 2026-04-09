import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { APP_COLORS } from '../constants/config';
import { useI18n } from '../i18n/i18n';

export default function LanguageToggle() {
  const { lang, setLanguage, t } = useI18n();

  return (
    <View style={styles.container}>
      <Text style={styles.label}>{t.home.language}</Text>
      <View style={styles.segment}>
        <Pressable
          onPress={() => void setLanguage('tr')}
          style={[styles.option, lang === 'tr' && styles.optionActive]}
        >
          <Text style={[styles.optionText, lang === 'tr' && styles.optionTextActive]}>TR</Text>
        </Pressable>
        <Pressable
          onPress={() => void setLanguage('en')}
          style={[styles.option, lang === 'en' && styles.optionActive]}
        >
          <Text style={[styles.optionText, lang === 'en' && styles.optionTextActive]}>EN</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'flex-end',
    gap: 6,
  },
  label: {
    color: APP_COLORS.textSecondary,
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 0.4,
  },
  segment: {
    flexDirection: 'row',
    backgroundColor: APP_COLORS.surface,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: APP_COLORS.border,
    padding: 3,
  },
  option: {
    minWidth: 44,
    paddingVertical: 7,
    paddingHorizontal: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  optionActive: {
    backgroundColor: APP_COLORS.accent,
  },
  optionText: {
    color: APP_COLORS.textSecondary,
    fontSize: 13,
    fontWeight: '700',
  },
  optionTextActive: {
    color: APP_COLORS.background,
  },
});
