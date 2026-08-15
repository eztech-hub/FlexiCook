import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Check, CheckCircle2, ChevronLeft, Minus, Plus } from 'lucide-react-native';
import type { RecipeConstraints, SkillLevel, Unit } from '@/domain/recipe';
import { getPrimaryIngredient } from '@/domain/recipe';
import { formatIngredientAmount } from '@/engine/formatMeasurement';
import { compatibleUnitsFor, convertQuantity, convertToUnitSystem, getUnitLabel } from '@/engine/unitConversion';
import { Button } from '@/components/Button';
import { Chip } from '@/components/Chip';
import { EmptyState } from '@/components/EmptyState';
import { Screen } from '@/components/Screen';
import { useApp } from '@/state/AppProvider';
import { colors, radii, spacing, typography } from '@/ui/theme';

const equipmentOptions = ['stovetop', 'oven', 'air fryer', 'grill', 'wok', 'blender'];

export default function AdaptRecipeScreen() {
  const params = useLocalSearchParams<{ id: string }>();
  const recipeId = Array.isArray(params.id) ? params.id[0] : params.id;
  const { getRecipe, state, adaptConstraints } = useApp();
  const recipe = getRecipe(recipeId);
  const primary = useMemo(() => recipe ? getPrimaryIngredient(recipe) : undefined, [recipe]);
  const preferredPrimary = useMemo(
    () => primary?.quantity !== undefined && primary.unit
      ? convertToUnitSystem(primary.quantity, primary.unit, state.preferences.unitSystem)
      : undefined,
    [primary, state.preferences.unitSystem],
  );
  const [quantity, setQuantity] = useState(preferredPrimary?.quantity.toString() ?? primary?.quantity?.toString() ?? '');
  const [unit, setUnit] = useState<Unit>(preferredPrimary?.unit ?? primary?.unit ?? 'oz');
  const [unavailable, setUnavailable] = useState<string[]>([]);
  const [spice, setSpice] = useState<'mild' | 'original' | 'spicy'>('original');
  const [skill, setSkill] = useState<SkillLevel>(state.preferences.skillLevel);
  const [equipment, setEquipment] = useState<string[]>(['stovetop']);
  const [servings, setServings] = useState(recipe?.servings ?? 4);
  const [error, setError] = useState<string>();
  const [summary, setSummary] = useState<string[]>();

  if (!recipe || !primary) {
    return <Screen contentStyle={styles.notFound}><EmptyState title="This recipe can’t be adapted yet" message="It needs at least one ingredient with a clear quantity and unit." actionLabel="Go back" onAction={() => router.back()} /></Screen>;
  }

  const apply = () => {
    const parsedQuantity = Number(quantity);
    if (!Number.isFinite(parsedQuantity) || parsedQuantity <= 0) {
      setError('Enter an amount greater than zero for the main ingredient.');
      return;
    }
    const quantityIsUnchanged =
      primary.quantity !== undefined && primary.unit !== undefined &&
      Math.abs(convertQuantity(parsedQuantity, unit, primary.unit) - primary.quantity) < 1e-9;
    const ingredientAmounts =
      quantityIsUnchanged
        ? undefined
        : [{ ingredientId: primary.id, quantity: parsedQuantity, unit }];
    const constraints: RecipeConstraints = {
      ingredientAmounts,
      unavailableIngredients: unavailable,
      spicePreference: spice,
      skillLevel: skill,
      equipment,
      desiredServings: servings === recipe.servings ? undefined : servings,
    };
    const result = adaptConstraints(recipe.id, constraints);
    if (result.error || !result.adaptation) {
      setError(result.error ?? 'Could not adapt this recipe.');
      return;
    }
    setSummary(result.adaptation.changes.map((change) => change.message).filter((message, index, all) => all.indexOf(message) === index).slice(0, 8));
    setError(undefined);
  };

  if (summary) {
    const updated = getRecipe(recipe.id) ?? recipe;
    return (
      <Screen contentStyle={styles.screen}>
        <View style={styles.successIcon}><CheckCircle2 size={38} color={colors.herb} /></View>
        <Text style={styles.title}>Your adapted recipe</Text>
        <Text style={styles.subtitle}>Everything below now works together.</Text>
        <View style={styles.summaryCard}>{summary.map((message) => <View key={message} style={styles.summaryRow}><Check size={17} color={colors.herb} /><Text style={styles.summaryText}>{message}</Text></View>)}</View>
        <View style={styles.preview}>
          <Text style={styles.sectionTitle}>Updated ingredients</Text>
          {updated.ingredients.map((ingredient) => <View key={ingredient.id} style={styles.previewRow}><Text style={styles.previewName}>{ingredient.name}</Text><Text style={styles.previewAmount}>{formatIngredientAmount(ingredient, state.preferences.unitSystem)}</Text></View>)}
        </View>
        <Button label="View full recipe" onPress={() => router.replace({ pathname: '/recipe/[id]', params: { id: recipe.id } })} style={styles.bottomButton} />
        <Button label="Start cooking" variant="secondary" onPress={() => router.replace({ pathname: '/cook/[id]', params: { id: recipe.id } })} style={styles.secondaryBottom} />
      </Screen>
    );
  }

  return (
    <Screen contentStyle={styles.screen}>
      <View style={styles.header}><Pressable accessibilityRole="button" accessibilityLabel="Go back" onPress={() => router.back()} style={styles.back}><ChevronLeft size={24} color={colors.ink} /></Pressable><View style={styles.headerCopy}><Text style={styles.eyebrow}>ADAPT RECIPE</Text><Text style={styles.headerTitle}>Make this recipe work for you</Text></View></View>

      <AdaptSection number="1" title="What are you cooking with?">
        <Text style={styles.primaryName}>{primary.name}</Text>
        <View style={styles.recipeCallout}><Text style={styles.muted}>Recipe</Text><Text style={styles.calloutValue}>{formatIngredientAmount(primary, state.preferences.unitSystem)}</Text></View>
        <Text style={styles.inputLabel}>I have</Text>
        <View style={styles.inputRow}><TextInput accessibilityLabel={`Amount of ${primary.name}`} keyboardType="decimal-pad" value={quantity} onChangeText={(value) => { setQuantity(value.replace(',', '.')); setError(undefined); }} style={styles.input} /><View style={styles.unitBox}><Text style={styles.unitText}>{getUnitLabel(unit)}</Text></View></View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>{compatibleUnitsFor(unit).map((candidate) => <Chip key={candidate} label={getUnitLabel(candidate)} selected={unit === candidate} onPress={() => setUnit(candidate)} />)}</ScrollView>
        <View style={styles.servingsRow}><View><Text style={styles.inputLabel}>Servings</Text><Text style={styles.muted}>Recipe makes {recipe.servings ?? 'a flexible amount'}</Text></View><View style={styles.stepper}><Pressable accessibilityRole="button" accessibilityLabel="Decrease servings" onPress={() => setServings(Math.max(1, servings - 1))} style={styles.stepperButton}><Minus size={18} color={colors.ink} /></Pressable><Text style={styles.servingsValue}>{servings}</Text><Pressable accessibilityRole="button" accessibilityLabel="Increase servings" onPress={() => setServings(servings + 1)} style={styles.stepperButton}><Plus size={18} color={colors.ink} /></Pressable></View></View>
      </AdaptSection>

      <AdaptSection number="2" title="Missing anything?" subtitle="Tap everything you don’t have.">
        <View style={styles.checklist}>{recipe.ingredients.filter((ingredient) => ingredient.id !== primary.id).map((ingredient) => {
          const checked = unavailable.includes(ingredient.id);
          return <Pressable key={ingredient.id} accessibilityRole="checkbox" accessibilityState={{ checked }} onPress={() => setUnavailable((items) => checked ? items.filter((id) => id !== ingredient.id) : [...items, ingredient.id])} style={styles.checkRow}><View style={[styles.checkbox, checked && styles.checkboxChecked]}>{checked ? <Check size={15} color={colors.surface} strokeWidth={3} /> : null}</View><Text style={styles.checkName}>{ingredient.name}</Text><Text style={styles.checkAmount}>{formatIngredientAmount(ingredient, state.preferences.unitSystem)}</Text></Pressable>;
        })}</View>
      </AdaptSection>

      <AdaptSection number="3" title="Spice level"><Segmented options={['mild', 'original', 'spicy']} value={spice} onChange={(value) => setSpice(value as typeof spice)} /></AdaptSection>
      <AdaptSection number="4" title="Skill level"><Segmented options={['beginner', 'comfortable', 'experienced']} value={skill} onChange={(value) => setSkill(value as SkillLevel)} /></AdaptSection>
      <AdaptSection number="5" title="Equipment" subtitle="Choose what you can use."><View style={styles.wrapChips}>{equipmentOptions.map((item) => <Chip key={item} label={item} showCheck selected={equipment.includes(item)} onPress={() => setEquipment((items) => items.includes(item) ? items.filter((value) => value !== item) : [...items, item])} />)}</View></AdaptSection>
      {error ? <Text accessibilityRole="alert" style={styles.error}>{error}</Text> : null}
      <Button label="Adapt recipe" onPress={apply} style={styles.bottomButton} />
    </Screen>
  );
}

function AdaptSection({ number, title, subtitle, children }: React.PropsWithChildren<{ number: string; title: string; subtitle?: string }>) {
  return <View style={styles.section}><View style={styles.sectionHeader}><View style={styles.number}><Text style={styles.numberText}>{number}</Text></View><View style={styles.sectionCopy}><Text style={styles.sectionTitle}>{title}</Text>{subtitle ? <Text style={styles.muted}>{subtitle}</Text> : null}</View></View><View style={styles.sectionBody}>{children}</View></View>;
}

function Segmented({ options, value, onChange }: { options: string[]; value: string; onChange: (value: string) => void }) {
  return <View style={styles.segmented}>{options.map((option) => <Pressable key={option} accessibilityRole="radio" accessibilityState={{ checked: value === option }} onPress={() => onChange(option)} style={[styles.segment, value === option && styles.segmentActive]}><Text style={[styles.segmentText, value === option && styles.segmentTextActive]}>{option}</Text></Pressable>)}</View>;
}

const styles = StyleSheet.create({
  screen: { padding: spacing.xl, paddingBottom: spacing.xxxl },
  notFound: { flexGrow: 1, justifyContent: 'center', padding: spacing.xl },
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginBottom: spacing.xl },
  back: { width: 44, height: 44, borderRadius: 22, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: colors.line },
  headerCopy: { flex: 1 },
  eyebrow: { ...typography.label, color: colors.accent, fontSize: 10 },
  headerTitle: { ...typography.title, marginTop: 2 },
  section: { backgroundColor: colors.surface, borderRadius: radii.lg, borderWidth: 1, borderColor: colors.line, marginTop: spacing.lg, overflow: 'hidden' },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', padding: spacing.lg, borderBottomWidth: 1, borderBottomColor: colors.line },
  number: { width: 30, height: 30, borderRadius: 15, backgroundColor: colors.herb, alignItems: 'center', justifyContent: 'center', marginRight: spacing.md },
  numberText: { ...typography.label, color: colors.surface },
  sectionCopy: { flex: 1 },
  sectionTitle: typography.heading,
  sectionBody: { padding: spacing.lg },
  primaryName: { ...typography.title, textTransform: 'capitalize' },
  recipeCallout: { flexDirection: 'row', justifyContent: 'space-between', backgroundColor: colors.surfaceMuted, borderRadius: radii.md, padding: spacing.md, marginTop: spacing.md },
  muted: typography.small,
  calloutValue: { ...typography.body, fontWeight: '700' },
  inputLabel: { ...typography.label, marginTop: spacing.lg, marginBottom: spacing.sm },
  inputRow: { flexDirection: 'row', gap: spacing.md },
  input: { ...typography.title, flex: 1, minHeight: 60, borderWidth: 1.5, borderColor: colors.accent, backgroundColor: colors.background, borderRadius: radii.md, paddingHorizontal: spacing.lg },
  unitBox: { minWidth: 90, borderRadius: radii.md, borderWidth: 1, borderColor: colors.line, alignItems: 'center', justifyContent: 'center' },
  unitText: { ...typography.body, fontWeight: '700' },
  chipRow: { gap: spacing.sm, paddingTop: spacing.md },
  servingsRow: { marginTop: spacing.lg, borderTopWidth: 1, borderTopColor: colors.line, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginTop: spacing.md },
  stepperButton: { width: 40, height: 40, borderRadius: 20, backgroundColor: colors.surfaceMuted, alignItems: 'center', justifyContent: 'center' },
  servingsValue: { ...typography.heading, minWidth: 28, textAlign: 'center' },
  checklist: { gap: spacing.xs },
  checkRow: { minHeight: 52, flexDirection: 'row', alignItems: 'center', borderBottomWidth: 1, borderBottomColor: colors.line, gap: spacing.md },
  checkbox: { width: 24, height: 24, borderRadius: 7, borderWidth: 1.5, borderColor: colors.line, alignItems: 'center', justifyContent: 'center' },
  checkboxChecked: { backgroundColor: colors.herb, borderColor: colors.herb },
  checkName: { ...typography.body, flex: 1, textTransform: 'capitalize' },
  checkAmount: typography.small,
  segmented: { flexDirection: 'row', backgroundColor: colors.surfaceMuted, borderRadius: radii.md, padding: 4 },
  segment: { flex: 1, minHeight: 44, borderRadius: radii.sm, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4 },
  segmentActive: { backgroundColor: colors.surface },
  segmentText: { ...typography.label, color: colors.inkMuted, textTransform: 'capitalize', textAlign: 'center' },
  segmentTextActive: { color: colors.ink },
  wrapChips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  error: { ...typography.small, color: colors.danger, marginTop: spacing.lg },
  bottomButton: { marginTop: spacing.xl },
  secondaryBottom: { marginTop: spacing.md },
  successIcon: { width: 72, height: 72, borderRadius: 24, backgroundColor: colors.herbSoft, alignItems: 'center', justifyContent: 'center', marginTop: spacing.xl },
  title: { ...typography.display, marginTop: spacing.xl },
  subtitle: { ...typography.body, color: colors.inkMuted, marginTop: spacing.sm },
  summaryCard: { backgroundColor: colors.herbSoft, borderRadius: radii.lg, padding: spacing.lg, marginTop: spacing.xl, gap: spacing.md },
  summaryRow: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm },
  summaryText: { ...typography.body, color: colors.herb, flex: 1 },
  preview: { backgroundColor: colors.surface, borderRadius: radii.lg, borderWidth: 1, borderColor: colors.line, padding: spacing.lg, marginTop: spacing.xl },
  previewRow: { minHeight: 48, borderBottomWidth: 1, borderBottomColor: colors.line, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.lg },
  previewName: { ...typography.body, textTransform: 'capitalize', flex: 1 },
  previewAmount: { ...typography.body, fontWeight: '700' },
});
