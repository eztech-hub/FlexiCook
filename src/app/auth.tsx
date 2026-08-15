import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import { ChevronLeft, Cloud, LockKeyhole, Mail } from 'lucide-react-native';
import { Button } from '@/components/Button';
import { Screen } from '@/components/Screen';
import { useAuth } from '@/state/AuthProvider';
import { colors, radii, spacing, typography } from '@/ui/theme';

export default function AuthScreen() {
  const { demoMode, signIn, signUp } = useAuth();
  const [mode, setMode] = useState<'sign-in' | 'sign-up'>('sign-in');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>();

  const submit = async () => {
    setLoading(true); setError(undefined);
    try {
      if (mode === 'sign-in') await signIn(email.trim(), password);
      else await signUp(email.trim(), password);
      router.back();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Authentication failed.');
    } finally { setLoading(false); }
  };

  return (
    <Screen safeBottom contentStyle={styles.screen}>
      <Pressable accessibilityRole="button" accessibilityLabel="Close" onPress={() => router.back()} style={styles.back}><ChevronLeft size={24} color={colors.ink} /></Pressable>
      <View style={styles.icon}><Cloud size={32} color={colors.herb} /></View>
      <Text style={styles.title}>{mode === 'sign-in' ? 'Sync your recipes' : 'Create your account'}</Text>
      <Text style={styles.subtitle}>Save adaptations and collections across devices with Supabase Auth.</Text>
      {demoMode ? <View style={styles.demoNotice}><Text style={styles.demoTitle}>Demo mode is active</Text><Text style={styles.demoText}>Add EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_ANON_KEY to enable this form. The rest of the app remains fully usable offline.</Text></View> : null}
      <View style={styles.fieldWrap}><Mail size={19} color={colors.inkMuted} /><TextInput accessibilityLabel="Email" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" placeholder="you@example.com" placeholderTextColor={colors.inkMuted} style={styles.input} /></View>
      <View style={styles.fieldWrap}><LockKeyhole size={19} color={colors.inkMuted} /><TextInput accessibilityLabel="Password" value={password} onChangeText={setPassword} secureTextEntry placeholder="At least 8 characters" placeholderTextColor={colors.inkMuted} style={styles.input} /></View>
      {error ? <Text accessibilityRole="alert" style={styles.error}>{error}</Text> : null}
      <Button label={mode === 'sign-in' ? 'Sign in' : 'Create account'} loading={loading} disabled={demoMode || !email.trim() || password.length < 8} onPress={() => void submit()} style={styles.submit} />
      <Pressable accessibilityRole="button" onPress={() => { setMode((value) => value === 'sign-in' ? 'sign-up' : 'sign-in'); setError(undefined); }}><Text style={styles.switchText}>{mode === 'sign-in' ? 'New to FlexiCook? Create an account' : 'Already have an account? Sign in'}</Text></Pressable>
    </Screen>
  );
}

const styles = StyleSheet.create({
  screen: { padding: spacing.xl },
  back: { width: 44, height: 44, borderRadius: 22, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line, alignItems: 'center', justifyContent: 'center' },
  icon: { width: 70, height: 70, borderRadius: 24, backgroundColor: colors.herbSoft, alignItems: 'center', justifyContent: 'center', marginTop: spacing.xxxl },
  title: { ...typography.display, marginTop: spacing.xl },
  subtitle: { ...typography.body, color: colors.inkMuted, marginTop: spacing.sm },
  demoNotice: { backgroundColor: '#FCF2DF', borderRadius: radii.md, padding: spacing.lg, marginTop: spacing.xl },
  demoTitle: { ...typography.label, color: '#805A1C' },
  demoText: { ...typography.small, color: '#805A1C', marginTop: 3 },
  fieldWrap: { minHeight: 56, flexDirection: 'row', alignItems: 'center', gap: spacing.md, backgroundColor: colors.surface, borderRadius: radii.md, borderWidth: 1, borderColor: colors.line, paddingHorizontal: spacing.lg, marginTop: spacing.lg },
  input: { ...typography.body, flex: 1, paddingVertical: spacing.md },
  error: { ...typography.small, color: colors.danger, marginTop: spacing.md },
  submit: { marginTop: spacing.xl },
  switchText: { ...typography.label, color: colors.accent, textAlign: 'center', marginTop: spacing.xl },
});
