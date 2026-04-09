import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';

import { APP_COLORS } from '../constants/config';

interface PhotoThumbnailProps {
  uri: string;
  size?: number;
}

export default function PhotoThumbnail({ uri, size = 80 }: PhotoThumbnailProps) {
  return (
    <View style={[styles.wrapper, { width: size, height: size }]}>
      {uri ? (
        <Image
          source={{ uri }}
          style={[styles.image, { width: size, height: size }]}
          resizeMode="cover"
        />
      ) : (
        <View style={[styles.image, styles.placeholder, { width: size, height: size }]}>
          <Text style={styles.placeholderText}>-</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: APP_COLORS.surface,
    borderWidth: 1,
    borderColor: APP_COLORS.border,
  },
  image: {
  },
  placeholder: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeholderText: {
    color: APP_COLORS.textMuted,
    fontSize: 16,
    fontWeight: '600',
  },
});
