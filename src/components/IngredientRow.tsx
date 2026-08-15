import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { ChevronRight, Sparkles } from 'lucide-react-native';
import type { Ingredient, UnitSystem } from '@/domain/recipe';
import { formatIngredientAmount } from '@/engine/formatMeasurement';
import { colors, spacing, typography } from '@/ui/theme';

export function IngredientRow({ ingredient, unitSystem, onPress }: { ingredient: Ingredient; unitSystem?: UnitSystem; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Adjust ${ingredient.name}, recipe amount ${formatIngredientAmount(ingredient, unitSystem)}`}
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      <View style={styles.textWrap}>
        <View style={styles.nameRow}>
          <Text style={styles.name}>{ingredient.name}</Text>
          {ingredient.isPrimaryIngredient ? (
            <View style={styles.primaryBadge}><Sparkles size={11} color={colors.accent} /><Text style={styles.primaryText}>Main</Text></View>
          ) : null}
        </View>
        {ingredient.preparation ? <Text style={styles.preparation}>{ingredient.preparation}</Text> : null}
      </View>
      <Text style={styles.amount}>{formatIngredientAmount(ingredient, unitSystem)}</Text>
      <ChevronRight size={19} color={colors.inkMuted} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { minHeight: 68, flexDirection: 'row', alignItems: 'center', borderBottomWidth: 1, borderBottomColor: colors.line, paddingVertical: spacing.md, gap: spacing.md },
  pressed: { opacity: 0.6 },
  textWrap: { flex: 1 },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  name: { ...typography.body, fontWeight: '600', textTransform: 'capitalize' },
  preparation: { ...typography.small, marginTop: 2 },
  amount: { ...typography.body, fontWeight: '700' },
  primaryBadge: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.accentSoft, borderRadius: 20, paddingHorizontal: 7, paddingVertical: 3, gap: 3 },
  primaryText: { ...typography.small, color: colors.accent, fontWeight: '700', fontSize: 10 },
});
