import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import { AlertCircle, ChevronLeft, Plus, Trash2 } from 'lucide-react-native';
import { recipeSchema, type Ingredient, type Recipe, type Unit } from '@/domain/recipe';
import { Button } from '@/components/Button';
import { EmptyState } from '@/components/EmptyState';
import { Screen } from '@/components/Screen';
import { getImportDraft, clearImportDraft } from '@/services/import/importDraftStore';
import { useApp } from '@/state/AppProvider';
import { colors, radii, spacing, typography } from '@/ui/theme';

export default function ImportReviewScreen() {
  const initial = getImportDraft();
  const [recipe, setRecipe] = useState<Recipe | null>(initial.recipe);
  const [validationError, setValidationError] = useState<string>();
  const { importRecipe } = useApp();
  if (!recipe) return <Screen contentStyle={styles.notFound}><EmptyState title="No import to review" message="Start from the Import tab and paste a recipe." actionLabel="Close" onAction={() => router.back()} /></Screen>;

  const updateIngredient = (id: string, patch: Partial<Ingredient>) => setRecipe((current) => current ? { ...current, ingredients: current.ingredients.map((ingredient) => ingredient.id === id ? { ...ingredient, ...patch } : ingredient) } : current);
  const save = () => {
    const validated = recipeSchema.safeParse({ ...recipe, updatedAt: new Date().toISOString() });
    if (!validated.success) {
      setValidationError(
        `Check the structured fields: ${validated.error.issues[0]?.message ?? 'invalid recipe'}`,
      );
      return;
    }
    importRecipe(validated.data);
    clearImportDraft();
    router.replace({ pathname: '/recipe/[id]', params: { id: recipe.id } });
  };

  return (
    <Screen contentStyle={styles.screen}>
      <View style={styles.header}><Pressable accessibilityRole="button" accessibilityLabel="Close review" onPress={() => router.back()} style={styles.back}><ChevronLeft size={24} color={colors.ink} /></Pressable><View><Text style={styles.eyebrow}>IMPORT REVIEW</Text><Text style={styles.title}>Check the structure</Text></View></View>
      {initial.warnings.map((warning) => <View key={warning} style={styles.warning}><AlertCircle size={18} color={colors.gold} /><Text style={styles.warningText}>{warning}</Text></View>)}
      <Text style={styles.label}>Recipe title</Text>
      <TextInput accessibilityLabel="Recipe title" value={recipe.title} onChangeText={(title) => setRecipe({ ...recipe, title })} style={styles.titleInput} />
      <Text style={styles.sectionTitle}>Ingredients</Text>
      <Text style={styles.help}>Quantities remain numeric and units stay structured for safe adaptation.</Text>
      <View style={styles.ingredients}>{recipe.ingredients.map((ingredient) => (
        <View key={ingredient.id} style={styles.ingredientCard}>
          <TextInput accessibilityLabel="Ingredient name" value={ingredient.name} onChangeText={(name) => updateIngredient(ingredient.id, { name })} style={[styles.field, styles.nameField]} />
          <TextInput accessibilityLabel={`Quantity for ${ingredient.name}`} value={ingredient.quantity?.toString() ?? ''} keyboardType="decimal-pad" onChangeText={(value) => updateIngredient(ingredient.id, { quantity: value ? Number(value) : undefined })} style={[styles.field, styles.quantityField]} />
          <TextInput accessibilityLabel={`Unit for ${ingredient.name}`} value={ingredient.unit ?? ''} onChangeText={(value) => updateIngredient(ingredient.id, { unit: value as Unit })} style={[styles.field, styles.unitField]} />
          <Pressable accessibilityRole="button" accessibilityLabel={`Remove ${ingredient.name}`} onPress={() => setRecipe({ ...recipe, ingredients: recipe.ingredients.filter((item) => item.id !== ingredient.id) })} style={styles.delete}><Trash2 size={18} color={colors.danger} /></Pressable>
        </View>
      ))}</View>
      <Pressable accessibilityRole="button" onPress={() => setRecipe({ ...recipe, ingredients: [...recipe.ingredients, { id: `ingredient-${Date.now()}`, name: 'new ingredient', scalingBehavior: 'linear' }] })} style={styles.addRow}><Plus size={18} color={colors.accent} /><Text style={styles.addText}>Add ingredient</Text></Pressable>
      <Text style={styles.sectionTitle}>Instructions</Text>
      {recipe.instructions.map((step, index) => <View key={step.id} style={styles.stepRow}><Text style={styles.stepNumber}>{index + 1}</Text><TextInput accessibilityLabel={`Instruction ${index + 1}`} value={step.text} multiline onChangeText={(text) => setRecipe({ ...recipe, instructions: recipe.instructions.map((item) => item.id === step.id ? { ...item, text } : item) })} style={styles.stepInput} /></View>)}
      {validationError ? <Text accessibilityRole="alert" style={styles.validationError}>{validationError}</Text> : null}
      <Button label="Save structured recipe" disabled={!recipe.title.trim() || recipe.ingredients.length === 0 || recipe.instructions.length === 0} onPress={save} style={styles.saveButton} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  screen: { padding: spacing.xl, paddingBottom: spacing.xxxl },
  notFound: { flexGrow: 1, justifyContent: 'center', padding: spacing.xl },
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginBottom: spacing.xl },
  back: { width: 44, height: 44, borderRadius: 22, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line, alignItems: 'center', justifyContent: 'center' },
  eyebrow: { ...typography.label, color: colors.accent, fontSize: 10 },
  title: typography.title,
  warning: { flexDirection: 'row', gap: spacing.sm, backgroundColor: '#FCF2DF', borderRadius: radii.md, padding: spacing.md, marginBottom: spacing.md },
  warningText: { ...typography.small, color: '#805A1C', flex: 1 },
  label: { ...typography.label, marginTop: spacing.lg, marginBottom: spacing.sm },
  titleInput: { ...typography.heading, minHeight: 56, borderWidth: 1, borderColor: colors.line, borderRadius: radii.md, backgroundColor: colors.surface, paddingHorizontal: spacing.lg },
  sectionTitle: { ...typography.title, marginTop: spacing.xxl },
  help: { ...typography.small, marginTop: spacing.xs },
  ingredients: { gap: spacing.sm, marginTop: spacing.lg },
  ingredientCard: { flexDirection: 'row', gap: spacing.sm, alignItems: 'center' },
  field: { ...typography.body, minHeight: 48, borderWidth: 1, borderColor: colors.line, borderRadius: radii.sm, backgroundColor: colors.surface, paddingHorizontal: spacing.sm },
  nameField: { flex: 1 },
  quantityField: { width: 62, textAlign: 'center' },
  unitField: { width: 64, textAlign: 'center' },
  delete: { width: 38, height: 44, alignItems: 'center', justifyContent: 'center' },
  addRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginTop: spacing.md, minHeight: 44 },
  addText: { ...typography.label, color: colors.accent },
  stepRow: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.md, marginTop: spacing.md },
  stepNumber: { ...typography.label, width: 28, height: 28, borderRadius: 14, backgroundColor: colors.herb, color: colors.surface, textAlign: 'center', paddingTop: 5 },
  stepInput: { ...typography.body, flex: 1, minHeight: 72, borderWidth: 1, borderColor: colors.line, borderRadius: radii.md, backgroundColor: colors.surface, padding: spacing.md, textAlignVertical: 'top' },
  validationError: { ...typography.small, color: colors.danger, marginTop: spacing.lg },
  saveButton: { marginTop: spacing.xxl },
});
