import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { ChevronLeft, Plus, Trash2 } from 'lucide-react-native';
import { cloneRecipe, recipeSchema, type Ingredient, type Recipe, type Unit } from '@/domain/recipe';
import { Button } from '@/components/Button';
import { EmptyState } from '@/components/EmptyState';
import { Screen } from '@/components/Screen';
import { useApp } from '@/state/AppProvider';
import { colors, radii, spacing, typography } from '@/ui/theme';

export default function EditRecipeScreen() {
  const params = useLocalSearchParams<{ id: string }>();
  const recipeId = Array.isArray(params.id) ? params.id[0] : params.id;
  const { getRecipe, saveUserEdit } = useApp();
  const source = getRecipe(recipeId);
  const [draft, setDraft] = useState<Recipe | null>(() => source ? cloneRecipe(source) : null);
  const [validationError, setValidationError] = useState<string>();

  if (!draft) {
    return <Screen contentStyle={styles.notFound}><EmptyState title="Recipe not found" message="There is no recipe to edit." actionLabel="Go back" onAction={() => router.back()} /></Screen>;
  }

  const updateIngredient = (id: string, patch: Partial<Ingredient>) => setDraft((current) => current ? { ...current, ingredients: current.ingredients.map((ingredient) => ingredient.id === id ? { ...ingredient, ...patch } : ingredient) } : current);
  const save = () => {
    const validated = recipeSchema.safeParse(draft);
    if (!validated.success) {
      setValidationError(
        `Check the structured fields: ${validated.error.issues[0]?.message ?? 'invalid recipe'}`,
      );
      return;
    }
    saveUserEdit(validated.data);
    router.back();
  };

  return (
    <Screen contentStyle={styles.screen}>
      <View style={styles.header}><Pressable accessibilityRole="button" accessibilityLabel="Cancel editing" onPress={() => router.back()} style={styles.back}><ChevronLeft size={24} color={colors.ink} /></Pressable><View><Text style={styles.eyebrow}>MANUAL EDIT</Text><Text style={styles.title}>Edit recipe</Text></View></View>
      <Text style={styles.notice}>Manual edits create a separate user-edited version. Restore Original remains available.</Text>
      <Text style={styles.label}>Title</Text><TextInput accessibilityLabel="Recipe title" value={draft.title} onChangeText={(title) => setDraft({ ...draft, title })} style={styles.titleInput} />
      <Text style={styles.sectionTitle}>Ingredients</Text>
      <View style={styles.list}>{draft.ingredients.map((ingredient) => <View key={ingredient.id} style={styles.ingredientRow}><TextInput accessibilityLabel="Ingredient name" value={ingredient.name} onChangeText={(name) => updateIngredient(ingredient.id, { name })} style={[styles.field, styles.name]} /><TextInput accessibilityLabel={`Quantity for ${ingredient.name}`} value={ingredient.quantity?.toString() ?? ''} keyboardType="decimal-pad" onChangeText={(value) => updateIngredient(ingredient.id, { quantity: value ? Number(value) : undefined })} style={[styles.field, styles.quantity]} /><TextInput accessibilityLabel={`Unit for ${ingredient.name}`} value={ingredient.unit ?? ''} onChangeText={(unit) => updateIngredient(ingredient.id, { unit: unit as Unit })} style={[styles.field, styles.unit]} /><Pressable accessibilityRole="button" accessibilityLabel={`Delete ${ingredient.name}`} onPress={() => setDraft({ ...draft, ingredients: draft.ingredients.filter((item) => item.id !== ingredient.id) })} style={styles.delete}><Trash2 size={18} color={colors.danger} /></Pressable></View>)}</View>
      <Pressable accessibilityRole="button" onPress={() => setDraft({ ...draft, ingredients: [...draft.ingredients, { id: `ingredient-${Date.now()}`, name: 'new ingredient', scalingBehavior: 'linear' }] })} style={styles.add}><Plus size={18} color={colors.accent} /><Text style={styles.addText}>Add ingredient</Text></Pressable>
      <Text style={styles.sectionTitle}>Instructions</Text>
      {draft.instructions.map((step, index) => <View key={step.id} style={styles.stepRow}><Text style={styles.stepNumber}>{index + 1}</Text><TextInput accessibilityLabel={`Instruction ${index + 1}`} value={step.text} multiline onChangeText={(text) => setDraft({ ...draft, instructions: draft.instructions.map((item) => item.id === step.id ? { ...item, text } : item) })} style={styles.stepInput} /></View>)}
      {validationError ? <Text accessibilityRole="alert" style={styles.validationError}>{validationError}</Text> : null}
      <Button label="Save manual edits" disabled={!draft.title.trim() || !draft.ingredients.length || !draft.instructions.length} onPress={save} style={styles.save} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  screen: { padding: spacing.xl, paddingBottom: spacing.xxxl },
  notFound: { flexGrow: 1, justifyContent: 'center', padding: spacing.xl },
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  back: { width: 44, height: 44, borderRadius: 22, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line, alignItems: 'center', justifyContent: 'center' },
  eyebrow: { ...typography.label, color: colors.accent, fontSize: 10 },
  title: typography.title,
  notice: { ...typography.small, color: colors.herb, backgroundColor: colors.herbSoft, borderRadius: radii.md, padding: spacing.md, marginTop: spacing.xl },
  label: { ...typography.label, marginTop: spacing.xl, marginBottom: spacing.sm },
  titleInput: { ...typography.heading, minHeight: 56, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.surface, borderRadius: radii.md, paddingHorizontal: spacing.lg },
  sectionTitle: { ...typography.title, marginTop: spacing.xxl },
  list: { gap: spacing.sm, marginTop: spacing.lg },
  ingredientRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  field: { ...typography.body, minHeight: 48, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.surface, borderRadius: radii.sm, paddingHorizontal: spacing.sm },
  name: { flex: 1 },
  quantity: { width: 62, textAlign: 'center' },
  unit: { width: 62, textAlign: 'center' },
  delete: { width: 38, height: 44, alignItems: 'center', justifyContent: 'center' },
  add: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, minHeight: 44, marginTop: spacing.md },
  addText: { ...typography.label, color: colors.accent },
  stepRow: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.md, marginTop: spacing.md },
  stepNumber: { ...typography.label, width: 28, height: 28, borderRadius: 14, backgroundColor: colors.herb, color: colors.surface, textAlign: 'center', paddingTop: 5 },
  stepInput: { ...typography.body, flex: 1, minHeight: 78, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.surface, borderRadius: radii.md, padding: spacing.md, textAlignVertical: 'top' },
  validationError: { ...typography.small, color: colors.danger, marginTop: spacing.lg },
  save: { marginTop: spacing.xxl },
});
