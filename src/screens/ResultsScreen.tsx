import { NativeStackScreenProps } from '@react-navigation/native-stack';
import React from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';

import EmptyState from '../components/EmptyState';
import FaceResultCard from '../components/FaceResultCard';
import { APP_COLORS, APP_LAYOUT } from '../constants/config';
import { interpolate, useI18n } from '../i18n/i18n';
import type { RootStackParamList } from '../navigation/AppNavigator';

type Props = NativeStackScreenProps<RootStackParamList, 'Results'>;

export default function ResultsScreen({ navigation, route }: Props) {
  const { t } = useI18n();
  const { results } = route.params;

  return (
    <View style={styles.container}>
      <Text style={styles.headerText}>
        {interpolate(t.results.found, { count: results.length })}
      </Text>
      <FlatList
        data={results}
        keyExtractor={(item) => `${item.faceId}-${item.photoId}`}
        contentContainerStyle={styles.listContent}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        renderItem={({ item }) => (
          <FaceResultCard
            result={item}
            onPress={() => navigation.navigate('Preview', { imageUri: item.photoUri })}
          />
        )}
        ListEmptyComponent={<EmptyState message={t.search.noResults} />}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: APP_COLORS.background,
    padding: APP_LAYOUT.screenPadding,
  },
  headerText: {
    color: APP_COLORS.textPrimary,
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 14,
  },
  listContent: {
    paddingBottom: 24,
  },
  separator: {
    height: 10,
  },
});
