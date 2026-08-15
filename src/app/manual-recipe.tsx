import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput } from 'react-native';
import { router } from 'expo-router';
import { ChevronLeft } from 'lucide-react-native';
import { Button } from '@/components/Button';
import { Screen } from '@/components/Screen';
import { parseRecipeText } from '@/services/import/normalizeRecipe';
import { setImportDraft } from '@/services/import/importDraftStore';
import { colors, radii, spacing, typography } from '@/ui/theme';

const starter = `My Recipe
Ingredients
1 lb main ingredient
1 tbsp olive oil
Instructions
Write the first step here.
Write the next step here.`;

export default function ManualRecipeScreen() {
  const [text, setText] = useState(starter);
  const [error, setError] = useState<string>();
  const review = () => {
    const result = parseRecipeText(text);
    if (!result.success) { setError(result.errors.join(' ')); return; }
    setImportDraft({ ...result.recipe, source: { type: 'manual' } }, result.warnings);
    router.replace('/import-review');
  };
  return <Screen contentStyle={styles.screen}><Pressable accessibilityRole="button" accessibilityLabel="Go back" onPress={() => router.back()} style={styles.back}><ChevronLeft size={24} color={colors.ink} /></Pressable><Text style={styles.title}>Create a recipe</Text><Text style={styles.subtitle}>Use simple headings. We’ll structure it before saving so every quantity can adapt.</Text><TextInput accessibilityLabel="Manual recipe text" multiline value={text} onChangeText={setText} style={styles.editor} textAlignVertical="top" />{error ? <Text accessibilityRole="alert" style={styles.error}>{error}</Text> : null}<Button label="Review structured recipe" onPress={review} style={styles.button} /></Screen>;
}

const styles = StyleSheet.create({
  screen: { padding: spacing.xl, paddingBottom: spacing.xxxl },
  back: { width: 44, height: 44, borderRadius: 22, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line, alignItems: 'center', justifyContent: 'center' },
  title: { ...typography.display, marginTop: spacing.xl },
  subtitle: { ...typography.body, color: colors.inkMuted, marginTop: spacing.sm },
  editor: { ...typography.body, minHeight: 430, backgroundColor: colors.surface, borderRadius: radii.lg, borderWidth: 1, borderColor: colors.line, padding: spacing.lg, marginTop: spacing.xl },
  error: { ...typography.small, color: colors.danger, marginTop: spacing.md },
  button: { marginTop: spacing.xl },
});
