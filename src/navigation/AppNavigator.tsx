import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Feather } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { APP_COLORS } from '../constants/config';
import { useI18n } from '../i18n/i18n';
import ImagePreviewScreen from '../screens/ImagePreviewScreen';
import HomeScreen from '../screens/HomeScreen';
import IndexScreen from '../screens/IndexScreen';
import SearchScreen from '../screens/SearchScreen';
import ResultsScreen from '../screens/ResultsScreen';
import DatabaseScreen from '../screens/DatabaseScreen';
import { SearchResult } from '../types/SearchResult';

export type RootTabParamList = {
  Home: undefined;
  Index: undefined;
  Search: undefined;
  Database: undefined;
};

export type RootStackParamList = {
  MainTabs: undefined;
  Results: { results: SearchResult[] };
  Preview: { imageUri: string };
};

const Tab = createBottomTabNavigator<RootTabParamList>();
const Stack = createNativeStackNavigator<RootStackParamList>();

const TAB_ICONS: Record<string, keyof typeof Feather.glyphMap> = {
  Home: 'home',
  Index: 'layers',
  Search: 'search',
  Database: 'database',
};

function TabIcon({ routeName, focused, color }: { routeName: string; focused: boolean; color: string }) {
  const iconName = TAB_ICONS[routeName] ?? 'circle';

  return (
    <View style={[styles.iconWrap, focused && styles.iconWrapActive]}>
      <Feather name={iconName} size={20} color={color} />
    </View>
  );
}

function MainTabs() {
  const { t } = useI18n();
  const insets = useSafeAreaInsets();

  return (
    <Tab.Navigator
      safeAreaInsets={{
        bottom: insets.bottom,
      }}
      screenOptions={({ route }) => ({
        headerStyle: {
          backgroundColor: APP_COLORS.background,
        },
        headerTintColor: APP_COLORS.textPrimary,
        headerTitleStyle: {
          fontWeight: '700',
        },
        tabBarIcon: ({ focused, color }) => (
          <TabIcon routeName={route.name} focused={focused} color={color} />
        ),
        tabBarStyle: {
          backgroundColor: APP_COLORS.surface,
          borderTopWidth: 0,
          elevation: 0,
          shadowOpacity: 0,
          paddingTop: 6,
          paddingBottom: Math.max(insets.bottom, 10),
          height: 64 + Math.max(insets.bottom, 10),
        },
        tabBarLabelStyle: {
          fontSize: 10,
          fontWeight: '600',
          marginTop: 2,
        },
        tabBarActiveTintColor: APP_COLORS.accent,
        tabBarInactiveTintColor: APP_COLORS.textMuted,
        tabBarHideOnKeyboard: true,
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} options={{ title: t.home.title }} />
      <Tab.Screen name="Index" component={IndexScreen} options={{ title: t.index.title }} />
      <Tab.Screen name="Search" component={SearchScreen} options={{ title: t.search.title }} />
      <Tab.Screen name="Database" component={DatabaseScreen} options={{ title: t.database.title }} />
    </Tab.Navigator>
  );
}

export function AppNavigator() {
  const { t } = useI18n();

  return (
    <Stack.Navigator>
      <Stack.Screen name="MainTabs" component={MainTabs} options={{ headerShown: false }} />
      <Stack.Screen
        name="Results"
        component={ResultsScreen}
        options={{
          title: t.results.title,
          headerStyle: {
            backgroundColor: APP_COLORS.background,
          },
          headerTintColor: APP_COLORS.textPrimary,
          headerTitleStyle: {
            fontWeight: '700',
          },
        }}
      />
      <Stack.Screen
        name="Preview"
        component={ImagePreviewScreen}
        options={{
          title: t.preview.title,
          headerStyle: {
            backgroundColor: '#000000',
          },
          headerTintColor: APP_COLORS.textPrimary,
          contentStyle: {
            backgroundColor: '#000000',
          },
        }}
      />
    </Stack.Navigator>
  );
}

const styles = StyleSheet.create({
  iconWrap: {
    width: 40,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconWrapActive: {
    backgroundColor: 'rgba(78, 205, 196, 0.12)',
  },
});
