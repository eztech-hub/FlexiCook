import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import 'react-native-gesture-handler';
import 'react-native-reanimated';
import { AppProvider } from '@/state/AppProvider';
import { AuthProvider } from '@/state/AuthProvider';
import { colors } from '@/ui/theme';

export const unstable_settings = { anchor: '(tabs)' };

export default function RootLayout() {
  return (
    <AuthProvider>
      <AppProvider>
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background }, animation: 'slide_from_right' }}>
          <Stack.Screen name="index" />
          <Stack.Screen name="onboarding" options={{ gestureEnabled: false }} />
          <Stack.Screen name="(tabs)" options={{ animation: 'fade' }} />
          <Stack.Screen name="recipe/[id]" />
          <Stack.Screen name="adapt/[id]" />
          <Stack.Screen name="cook/[id]" options={{ gestureEnabled: false }} />
          <Stack.Screen name="edit-recipe/[id]" options={{ presentation: 'modal' }} />
          <Stack.Screen name="auth" options={{ presentation: 'modal' }} />
          <Stack.Screen name="import-review" options={{ presentation: 'modal' }} />
          <Stack.Screen name="manual-recipe" options={{ presentation: 'modal' }} />
          <Stack.Screen name="local-data" options={{ presentation: 'modal' }} />
          <Stack.Screen name="photo-credits" options={{ presentation: 'modal' }} />
        </Stack>
        <StatusBar style="dark" />
      </AppProvider>
    </AuthProvider>
  );
}
