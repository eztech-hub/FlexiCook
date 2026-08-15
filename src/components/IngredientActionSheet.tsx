import React, { useMemo, useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import * as Haptics from 'expo-haptics';
import { Check, ChevronLeft, X } from 'lucide-react-native';
import type { Ingredient, Recipe, SubstitutionOption, Unit, UnitSystem } from '@/domain/recipe';
import { formatIngredientAmount, formatMeasurement } from '@/engine/formatMeasurement';
import { getSubstitutionOptions } from '@/engine/substitutions';
import { compatibleUnitsFor, convertToUnitSystem, getUnitLabel } from '@/engine/unitConversion';
import { colors, radii, shadow, spacing, typography } from '@/ui/theme';
import { Button } from './Button';
import { Chip } from './Chip';

type IngredientActionSheetProps = {
  recipe: Recipe;
  ingredient?: Ingredient;
  visible: boolean;
  onClose: () => void;
  onAdapt: (quantity: number, unit: Unit) => string | undefined;
  onSubstitute: (option: SubstitutionOption) => string | undefined;
  onManualEdit: () => void;
  unitSystem?: UnitSystem;
};

export function IngredientActionSheet({
  recipe,
  ingredient,
  visible,
  onClose,
  onAdapt,
  onSubstitute,
  onManualEdit,
  unitSystem,
}: IngredientActionSheetProps) {
  const preferredAmount =
    ingredient?.quantity !== undefined && ingredient.unit && unitSystem
      ? convertToUnitSystem(ingredient.quantity, ingredient.unit, unitSystem)
      : undefined;
  const [mode, setMode] = useState<'adjust' | 'missing'>('adjust');
  const [quantity, setQuantity] = useState(
    preferredAmount?.quantity.toString() ?? ingredient?.quantity?.toString() ?? '',
  );
  const [unit, setUnit] = useState<Unit>(preferredAmount?.unit ?? ingredient?.unit ?? 'oz');
  const [error, setError] = useState<string>();
  const options = useMemo(
    () => (ingredient ? getSubstitutionOptions(recipe, ingredient.id) : []),
    [ingredient, recipe],
  );

  if (!ingredient) return null;
  const units = compatibleUnitsFor(unit);

  const submitAdaptation = () => {
    const parsed = Number(quantity);
    if (!Number.isFinite(parsed) || parsed <= 0) {
      setError('Enter an amount greater than zero.');
      return;
    }
    const nextError = onAdapt(parsed, unit);
    if (nextError) {
      setError(nextError);
      return;
    }
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    onClose();
  };

  const selectSubstitute = (option: SubstitutionOption) => {
    const nextError = onSubstitute(option);
    if (nextError) {
      setError(nextError);
      return;
    }
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose} statusBarTranslucent>
      <KeyboardAvoidingView style={styles.fill} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <Pressable style={styles.backdrop} onPress={onClose} accessibilityLabel="Close ingredient options" />
        <View style={styles.sheet}>
          <View style={styles.handle} />
          <View style={styles.header}>
            {mode === 'missing' ? (
              <Pressable accessibilityRole="button" accessibilityLabel="Back to amount adjustment" onPress={() => setMode('adjust')} style={styles.iconButton}>
                <ChevronLeft size={22} color={colors.ink} />
              </Pressable>
            ) : <View style={styles.iconSpacer} />}
            <Text style={styles.title} numberOfLines={1}>{mode === 'adjust' ? `Adjust ${ingredient.name}` : `Replace ${ingredient.name}`}</Text>
            <Pressable accessibilityRole="button" accessibilityLabel="Close" onPress={onClose} style={styles.iconButton}>
              <X size={21} color={colors.ink} />
            </Pressable>
          </View>

          {mode === 'adjust' ? (
            <View>
              <View style={styles.recipeAmount}>
                <Text style={styles.mutedLabel}>Recipe calls for</Text>
                <Text style={styles.recipeValue}>{formatIngredientAmount(ingredient, unitSystem)}</Text>
              </View>
              <Text style={styles.question}>How much are you cooking?</Text>
              <View style={styles.inputRow}>
                <TextInput
                  accessibilityLabel={`Amount of ${ingredient.name} you have`}
                  value={quantity}
                  onChangeText={(value) => { setQuantity(value.replace(',', '.')); setError(undefined); }}
                  keyboardType="decimal-pad"
                  selectTextOnFocus
                  style={styles.input}
                />
                <View style={styles.unitDisplay}><Text style={styles.unitDisplayText}>{getUnitLabel(unit)}</Text></View>
              </View>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.unitRow}>
                {units.map((candidate) => (
                  <Chip key={candidate} label={getUnitLabel(candidate)} selected={candidate === unit} onPress={() => setUnit(candidate)} />
                ))}
              </ScrollView>
              {error ? <Text accessibilityRole="alert" style={styles.error}>{error}</Text> : null}
              <Button label="Adapt whole recipe" onPress={submitAdaptation} style={styles.primaryButton} />
              <View style={styles.secondaryActions}>
                <Button label="I don’t have this" variant="quiet" onPress={() => setMode('missing')} style={styles.secondaryButton} />
                <Button label="Edit manually" variant="quiet" onPress={onManualEdit} style={styles.secondaryButton} />
              </View>
            </View>
          ) : (
            <ScrollView showsVerticalScrollIndicator={false} style={styles.optionsScroll}>
              <Text style={styles.question}>Choose a substitute</Text>
              <Text style={styles.description}>We’ll change the ingredient and keep the recipe coherent.</Text>
              {options.length ? options.map((option, index) => {
                const amount = ingredient.quantity === undefined
                  ? undefined
                  : formatMeasurement(
                      ingredient.quantity * (option.quantityMultiplier ?? 1),
                      option.unit ?? ingredient.unit,
                    );
                return (
                  <Pressable key={option.ingredientName} accessibilityRole="button" accessibilityLabel={`Use ${option.ingredientName}${amount ? `, ${amount}` : ''}. ${option.compatibility} match.${option.flavorImpact ? ` ${option.flavorImpact}` : ''}`} onPress={() => selectSubstitute(option)} style={({ pressed }) => [styles.option, index === 0 && styles.bestOption, pressed && styles.pressed]}>
                    <View style={styles.optionTop}>
                      <View style={styles.optionCopy}>
                        {index === 0 ? <Text style={styles.bestLabel}>BEST MATCH</Text> : null}
                        <Text style={styles.optionName}>{option.ingredientName}</Text>
                        {amount ? <Text style={styles.optionAmount}>{amount}</Text> : null}
                      </View>
                      <View style={styles.compatibility}><Check size={13} color={colors.herb} /><Text style={styles.compatibilityText}>{option.compatibility}</Text></View>
                    </View>
                    {option.flavorImpact ? <Text style={styles.impact}>{option.flavorImpact}</Text> : null}
                  </Pressable>
                );
              }) : (
                <View style={styles.noOptions}><Text style={styles.optionName}>No confident match yet</Text><Text style={styles.impact}>Keep the ingredient unchecked and review it manually, or connect an AI provider for contextual suggestions.</Text></View>
              )}
              {error ? <Text accessibilityRole="alert" style={styles.error}>{error}</Text> : null}
            </ScrollView>
          )}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, justifyContent: 'flex-end' },
  backdrop: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, backgroundColor: colors.overlay },
  sheet: { maxHeight: '88%', backgroundColor: colors.background, borderTopLeftRadius: radii.xl, borderTopRightRadius: radii.xl, paddingHorizontal: spacing.xl, paddingBottom: Platform.OS === 'ios' ? 34 : spacing.xl, ...shadow },
  handle: { width: 42, height: 5, borderRadius: 3, backgroundColor: '#C9C4BB', alignSelf: 'center', marginTop: spacing.sm, marginBottom: spacing.md },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 48 },
  title: { ...typography.heading, flex: 1, textAlign: 'center', textTransform: 'capitalize' },
  iconButton: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  iconSpacer: { width: 44 },
  recipeAmount: { backgroundColor: colors.surfaceMuted, borderRadius: radii.md, padding: spacing.lg, marginTop: spacing.md, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  mutedLabel: typography.small,
  recipeValue: { ...typography.body, fontWeight: '700' },
  question: { ...typography.heading, marginTop: spacing.xl },
  description: { ...typography.body, color: colors.inkMuted, marginTop: spacing.xs },
  inputRow: { flexDirection: 'row', gap: spacing.md, marginTop: spacing.lg },
  input: { ...typography.title, flex: 1, minHeight: 62, borderRadius: radii.md, backgroundColor: colors.surface, borderWidth: 1.5, borderColor: colors.accent, paddingHorizontal: spacing.lg },
  unitDisplay: { minWidth: 92, minHeight: 62, borderRadius: radii.md, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line, alignItems: 'center', justifyContent: 'center' },
  unitDisplayText: { ...typography.body, fontWeight: '700' },
  unitRow: { gap: spacing.sm, paddingVertical: spacing.md },
  error: { ...typography.small, color: colors.danger, marginTop: spacing.sm },
  primaryButton: { marginTop: spacing.lg },
  secondaryActions: { flexDirection: 'row', justifyContent: 'center', marginTop: spacing.sm },
  secondaryButton: { flex: 1, paddingHorizontal: spacing.sm },
  optionsScroll: { marginTop: spacing.xs },
  option: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line, borderRadius: radii.md, padding: spacing.lg, marginTop: spacing.md },
  bestOption: { borderColor: colors.herb, borderWidth: 1.5 },
  pressed: { opacity: 0.7 },
  optionTop: { flexDirection: 'row', justifyContent: 'space-between', gap: spacing.md },
  optionCopy: { flex: 1 },
  bestLabel: { ...typography.label, color: colors.herb, fontSize: 10, marginBottom: 3 },
  optionName: { ...typography.heading, fontSize: 17, textTransform: 'capitalize' },
  optionAmount: { ...typography.body, fontWeight: '700', marginTop: 3 },
  compatibility: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: colors.herbSoft, borderRadius: radii.pill, paddingHorizontal: spacing.sm, height: 28 },
  compatibilityText: { ...typography.small, color: colors.herb, textTransform: 'capitalize', fontWeight: '700' },
  impact: { ...typography.small, marginTop: spacing.sm },
  noOptions: { backgroundColor: colors.surface, borderRadius: radii.md, padding: spacing.lg, marginTop: spacing.lg },
});
