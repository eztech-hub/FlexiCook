import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { CheckCircle2, RotateCcw } from 'lucide-react-native';
import type { RecipeVersionState } from '@/domain/recipe';
import { colors, radii, spacing, typography } from '@/ui/theme';

export function AdaptationBanner({ version, onRestore }: { version?: RecipeVersionState; onRestore: () => void }) {
  if (!version || version.version === 'original' || !version.history.length) return null;
  const latest = version.history[version.history.length - 1];
  return (
    <View style={styles.container}>
      <CheckCircle2 size={22} color={colors.herb} />
      <View style={styles.copy}>
        <Text style={styles.title}>Your adapted recipe</Text>
        <Text style={styles.message} numberOfLines={2}>{latest.changes[0]?.message ?? 'Recipe adapted to fit what you have'}</Text>
      </View>
      <Pressable accessibilityRole="button" accessibilityLabel="Restore original recipe" onPress={onRestore} style={styles.restore}>
        <RotateCcw size={16} color={colors.herb} /><Text style={styles.restoreText}>Restore</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flexDirection: 'row', gap: spacing.md, alignItems: 'center', backgroundColor: colors.herbSoft, borderRadius: radii.md, padding: spacing.lg, borderWidth: 1, borderColor: '#CFE0D5' },
  copy: { flex: 1 },
  title: { ...typography.label, color: colors.herb },
  message: { ...typography.small, color: colors.herb, marginTop: 2 },
  restore: { flexDirection: 'row', gap: 5, alignItems: 'center', minHeight: 40, paddingHorizontal: spacing.sm },
  restoreText: { ...typography.label, color: colors.herb },
});
