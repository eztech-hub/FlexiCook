import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { Redirect } from 'expo-router';
import { useApp } from '@/state/AppProvider';
import { colors } from '@/ui/theme';

export default function Index() {
  const { state } = useApp();
  if (!state.hydrated) {
    return <View style={styles.loading}><ActivityIndicator size="large" color={colors.accent} /></View>;
  }
  return <Redirect href={state.onboardingComplete ? '/(tabs)' : '/onboarding'} />;
}

const styles = StyleSheet.create({ loading: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.background } });
