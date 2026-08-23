import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { router, type Href } from 'expo-router';
import { Bookmark, ChefHat, Cloud, Database, Images, Laptop, LogOut, Ruler, ShieldCheck, UserRound } from 'lucide-react-native';
import type { SkillLevel, UnitSystem } from '@/domain/recipe';
import { isLocalEdition, runtimeConfig } from '@/config/runtime';
import { Button } from '@/components/Button';
import { Chip } from '@/components/Chip';
import { Screen } from '@/components/Screen';
import { useApp } from '@/state/AppProvider';
import { useAuth } from '@/state/AuthProvider';
import { colors, radii, spacing, typography } from '@/ui/theme';

export default function ProfileScreen() {
  const { state, recipes, setPreferences } = useApp();
  const { user, demoMode, signOut } = useAuth();
  return (
    <Screen contentStyle={styles.screen}>
      <Text style={styles.title}>Profile</Text>
      <View style={styles.accountCard}>
        <View style={styles.avatar}>{isLocalEdition ? <Laptop size={29} color={colors.herb} /> : <UserRound size={29} color={colors.herb} />}</View>
        <View style={styles.accountCopy}><Text style={styles.accountName}>{isLocalEdition ? 'Local cook' : user?.email ?? 'Local cook'}</Text><Text style={styles.accountDetail}>{isLocalEdition ? `Local desktop/web edition · ${runtimeConfig.aiProvider === 'ollama' ? 'Ollama enabled' : 'no AI required'}` : demoMode ? 'Demo mode · saved on this device' : 'Supabase sync enabled'}</Text></View>
        {!isLocalEdition && user ? <Pressable accessibilityRole="button" accessibilityLabel="Sign out" onPress={() => void signOut()} style={styles.signOut}><LogOut size={20} color={colors.inkMuted} /></Pressable> : null}
      </View>
      {isLocalEdition ? <Button label="Local data & backups" variant="secondary" onPress={() => router.push('/local-data' as Href)} style={styles.authButton} /> : !user ? <Button label={demoMode ? 'Set up Supabase to sign in' : 'Sign in or create account'} variant="secondary" onPress={() => router.push('/auth')} style={styles.authButton} /> : null}

      <Text style={styles.sectionTitle}>Cooking preferences</Text>
      <PreferenceCard icon={<ChefHat size={22} color={colors.herb} />} title="Guidance level" subtitle="Controls detail in instructions and cook mode">
        <View style={styles.chips}>{(['beginner', 'comfortable', 'experienced'] as SkillLevel[]).map((level) => <Chip key={level} label={level} selected={state.preferences.skillLevel === level} onPress={() => setPreferences({ skillLevel: level })} />)}</View>
      </PreferenceCard>
      <PreferenceCard icon={<Ruler size={22} color={colors.herb} />} title="Measurements" subtitle="Only dimensionally valid conversions are offered">
        <View style={styles.chips}>{(['us', 'metric'] as UnitSystem[]).map((system) => <Chip key={system} label={system === 'us' ? 'US' : 'Metric'} selected={state.preferences.unitSystem === system} onPress={() => setPreferences({ unitSystem: system })} />)}</View>
      </PreferenceCard>

      <Text style={styles.sectionTitle}>Your FlexiCook</Text>
      <View style={styles.statsRow}>
        <Stat icon={<Bookmark size={20} color={colors.accent} />} value={state.savedIds.length + state.savedPosts.length} label="Saved items" />
        <Stat icon={<Database size={20} color={colors.accent} />} value={recipes.length} label="Recipes" />
        <Stat icon={<Cloud size={20} color={colors.accent} />} value={Object.keys(state.versions).length} label="Adapted" />
      </View>
      <View style={styles.privacy}><ShieldCheck size={22} color={colors.herb} /><View style={styles.privacyCopy}><Text style={styles.privacyTitle}>{isLocalEdition ? 'Private by default' : 'Originals stay recoverable'}</Text><Text style={styles.privacyText}>{isLocalEdition ? 'Recipes, adaptations, collections, and preferences stay in this browser. Export a backup whenever you want a portable copy.' : 'Adaptations create a separate version. Canonical and imported source recipes are never silently overwritten.'}</Text></View></View>
      <Button label="Recipe photo credits" variant="secondary" icon={<Images size={18} color={colors.herb} />} onPress={() => router.push('/photo-credits' as Href)} style={styles.creditsButton} />
      {state.persistenceError ? <Text accessibilityRole="alert" style={styles.error}>{state.persistenceError}</Text> : null}
    </Screen>
  );
}

function PreferenceCard({ icon, title, subtitle, children }: React.PropsWithChildren<{ icon: React.ReactNode; title: string; subtitle: string }>) {
  return <View style={styles.preferenceCard}><View style={styles.preferenceHeader}><View style={styles.preferenceIcon}>{icon}</View><View style={styles.preferenceCopy}><Text style={styles.preferenceTitle}>{title}</Text><Text style={styles.preferenceSubtitle}>{subtitle}</Text></View></View>{children}</View>;
}

function Stat({ icon, value, label }: { icon: React.ReactNode; value: number; label: string }) {
  return <View style={styles.stat}>{icon}<Text style={styles.statValue}>{value}</Text><Text style={styles.statLabel}>{label}</Text></View>;
}

const styles = StyleSheet.create({
  screen: { padding: spacing.xl, paddingBottom: spacing.xxxl },
  title: typography.display,
  accountCard: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, backgroundColor: colors.herb, borderRadius: radii.lg, padding: spacing.lg, marginTop: spacing.xl },
  avatar: { width: 54, height: 54, borderRadius: 19, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center' },
  accountCopy: { flex: 1 },
  accountName: { ...typography.heading, color: colors.surface },
  accountDetail: { ...typography.small, color: '#D6E6DB', marginTop: 2 },
  signOut: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.9)', borderRadius: 16 },
  authButton: { marginTop: spacing.md },
  sectionTitle: { ...typography.title, marginTop: spacing.xxl, marginBottom: spacing.md },
  preferenceCard: { backgroundColor: colors.surface, borderRadius: radii.lg, borderWidth: 1, borderColor: colors.line, padding: spacing.lg, marginBottom: spacing.md },
  preferenceHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginBottom: spacing.lg },
  preferenceIcon: { width: 44, height: 44, borderRadius: 15, backgroundColor: colors.herbSoft, alignItems: 'center', justifyContent: 'center' },
  preferenceCopy: { flex: 1 },
  preferenceTitle: typography.heading,
  preferenceSubtitle: typography.small,
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  statsRow: { flexDirection: 'row', gap: spacing.sm },
  stat: { flex: 1, minHeight: 112, backgroundColor: colors.surface, borderRadius: radii.md, borderWidth: 1, borderColor: colors.line, padding: spacing.md, alignItems: 'center', justifyContent: 'center' },
  statValue: { ...typography.title, marginTop: spacing.xs },
  statLabel: typography.small,
  privacy: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.md, backgroundColor: colors.herbSoft, borderRadius: radii.lg, padding: spacing.lg, marginTop: spacing.xl },
  privacyCopy: { flex: 1 },
  privacyTitle: { ...typography.label, color: colors.herb },
  privacyText: { ...typography.small, color: colors.herb, marginTop: 3 },
  creditsButton: { marginTop: spacing.md },
  error: { ...typography.small, color: colors.danger, marginTop: spacing.md },
});
