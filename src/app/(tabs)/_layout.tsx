import React from 'react';
import { Tabs } from 'expo-router';
import { Bookmark, House, Import, UserRound } from 'lucide-react-native';
import { colors } from '@/ui/theme';

export default function TabLayout() {
  return (
    <Tabs screenOptions={{ headerShown: false, tabBarActiveTintColor: colors.accent, tabBarInactiveTintColor: colors.inkMuted, tabBarLabelStyle: { fontSize: 11, fontWeight: '700', marginTop: 1 }, tabBarStyle: { backgroundColor: colors.surface, borderTopColor: colors.line, height: 66, paddingTop: 7, paddingBottom: 7 } }}>
      <Tabs.Screen name="index" options={{ title: 'Home', tabBarIcon: ({ color, size }) => <House color={color} size={size} /> }} />
      <Tabs.Screen name="saved" options={{ title: 'Saved', tabBarIcon: ({ color, size }) => <Bookmark color={color} size={size} /> }} />
      <Tabs.Screen name="import" options={{ title: 'Import', tabBarIcon: ({ color, size }) => <Import color={color} size={size} /> }} />
      <Tabs.Screen name="profile" options={{ title: 'Profile', tabBarIcon: ({ color, size }) => <UserRound color={color} size={size} /> }} />
    </Tabs>
  );
}
