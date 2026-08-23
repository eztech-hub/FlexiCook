import React, { useEffect, useMemo, useState } from 'react';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { Bookmark, ChefHat, ChevronLeft, Clock, Gauge, Minus, PackageOpen, Settings2, Sparkles, Users, Wrench } from 'lucide-react-native';
import type { Ingredient } from '@/domain/recipe';
import { getPrimaryIngredient, getTotalTime } from '@/domain/recipe';
import { renderInstructionText } from '@/engine/renderInstruction';
import { Screen } from '@/components/Screen';
import { Button } from '@/components/Button';
import { EmptyState } from '@/components/EmptyState';
import { IngredientRow } from '@/components/IngredientRow';
import { IngredientActionSheet } from '@/components/IngredientActionSheet';
import { AdaptationBanner } from '@/components/AdaptationBanner';
import { useApp } from '@/state/AppProvider';
import { recipePhotoCreditById } from '@/data/recipePhotoCredits';
import { resolveRecipeImage } from '@/ui/recipeImages';
import { colors, radii, shadow, spacing, typography } from '@/ui/theme';

export default function RecipeDetailScreen() {
  const params = useLocalSearchParams<{ id: string }>();
  const recipeId = Array.isArray(params.id) ? params.id[0] : params.id;
  const { getRecipe, getVersion, state, toggleSaved, markRecent, adaptByIngredient, applySubstitution, restoreOriginal } = useApp();
  const recipe = getRecipe(recipeId);
  const version = getVersion(recipeId);
  const [selectedIngredient, setSelectedIngredient] = useState<Ingredient>();
  const [sheetOpen, setSheetOpen] = useState(false);
  const effectiveSkill = version?.history[version.history.length - 1]?.constraints?.skillLevel ?? state.preferences.skillLevel;
  const photoCredit = recipeId ? recipePhotoCreditById[recipeId] : undefined;

  useEffect(() => {
    if (recipeId) markRecent(recipeId);
    // markRecent is intentionally omitted: this should run only when the route id changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [recipeId]);

  const primary = useMemo(() => recipe ? getPrimaryIngredient(recipe) : undefined, [recipe]);
  if (!recipe) {
    return <Screen contentStyle={styles.notFound}><EmptyState title="Recipe not found" message="It may have been removed or failed to sync." actionLabel="Back to Home" onAction={() => router.replace('/(tabs)')} /></Screen>;
  }

  const openIngredient = (ingredient: Ingredient) => { setSelectedIngredient(ingredient); setSheetOpen(true); };
  const openAdaptScreen = () => router.push({ pathname: '/adapt/[id]', params: { id: recipe.id } });

  return (
    <View style={styles.root}>
      <Screen contentStyle={styles.screen}>
        <View style={styles.hero}>
          <Image source={resolveRecipeImage(recipe.imageUrl)} style={styles.image} contentFit="cover" transition={180} />
          <Pressable accessibilityRole="button" accessibilityLabel="Go back" onPress={() => router.back()} style={[styles.overlayButton, styles.back]}><ChevronLeft size={24} color={colors.ink} /></Pressable>
          <Pressable accessibilityRole="button" accessibilityLabel={state.savedIds.includes(recipe.id) ? 'Remove from saved' : 'Save recipe'} onPress={() => toggleSaved(recipe.id)} style={[styles.overlayButton, styles.save]}><Bookmark size={21} color={state.savedIds.includes(recipe.id) ? colors.accent : colors.ink} fill={state.savedIds.includes(recipe.id) ? colors.accent : 'transparent'} /></Pressable>
        </View>
        <View style={styles.content}>
          <Text style={styles.source}>{recipe.source?.creator ?? 'FlexiCook Kitchen'}</Text>
          {photoCredit ? (
            <Pressable accessibilityRole="link" onPress={() => void Linking.openURL(photoCredit.sourceFileUrl)}>
              <Text style={styles.photoCredit}>Photo: {photoCredit.creator} · {photoCredit.license}</Text>
            </Pressable>
          ) : null}
          <Text style={styles.title}>{recipe.title}</Text>
          {recipe.description ? <Text style={styles.description}>{recipe.description}</Text> : null}
          <View style={styles.metaRow}>
            <View style={styles.meta}><Clock size={18} color={colors.herb} /><Text style={styles.metaValue}>{getTotalTime(recipe)} min</Text></View>
            <View style={styles.meta}><Gauge size={18} color={colors.herb} /><Text style={styles.metaValue}>{recipe.difficulty ?? 'Flexible'}</Text></View>
            <View style={styles.meta}><Users size={18} color={colors.herb} /><Text style={styles.metaValue}>{recipe.servings ? `${Math.round(recipe.servings * 10) / 10} servings` : 'Flexible'}</Text></View>
          </View>

          <AdaptationBanner version={version} onRestore={() => restoreOriginal(recipe.id)} />

          <View style={styles.adaptCard}>
            <View style={styles.adaptHeadingRow}><View style={styles.adaptIcon}><Sparkles size={21} color={colors.accent} /></View><View style={styles.adaptHeadingCopy}><Text style={styles.adaptTitle}>Adapt This Recipe</Text><Text style={styles.adaptSubtitle}>Make it work with what you have.</Text></View></View>
            <Button label="Adapt recipe" onPress={openAdaptScreen} style={styles.adaptButton} />
            <View style={styles.quickGrid}>
              <QuickAction icon={<Settings2 size={18} color={colors.herb} />} label="Main amount" onPress={() => primary && openIngredient(primary)} />
              <QuickAction icon={<PackageOpen size={18} color={colors.herb} />} label="Missing something?" onPress={openAdaptScreen} />
              <QuickAction icon={<Users size={18} color={colors.herb} />} label="Servings" onPress={openAdaptScreen} />
              <QuickAction icon={<Minus size={18} color={colors.herb} />} label="Less spicy" onPress={openAdaptScreen} />
              <QuickAction icon={<Wrench size={18} color={colors.herb} />} label="Equipment" onPress={openAdaptScreen} />
              <QuickAction icon={<ChefHat size={18} color={colors.herb} />} label="Skill level" onPress={openAdaptScreen} />
            </View>
          </View>

          <View style={styles.section}>
            <View style={styles.sectionHeading}><Text style={styles.sectionTitle}>Ingredients</Text><Text style={styles.tapHint}>Tap any ingredient to adapt</Text></View>
            <View style={styles.ingredients}>{recipe.ingredients.map((ingredient) => <IngredientRow key={`${ingredient.id}-${ingredient.quantity ?? 'none'}-${ingredient.unit ?? 'none'}-${ingredient.name}`} ingredient={ingredient} unitSystem={state.preferences.unitSystem} onPress={() => openIngredient(ingredient)} />)}</View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Instructions</Text>
            <View style={styles.steps}>{[...recipe.instructions].sort((a, b) => a.order - b.order).map((step) => (
              <View key={step.id} style={styles.step}>
                <View style={styles.stepNumber}><Text style={styles.stepNumberText}>{step.order}</Text></View>
                <View style={styles.stepCopy}><Text style={styles.stepText}>{renderInstructionText(recipe, step, effectiveSkill, state.preferences.unitSystem)}</Text>{step.durationSeconds ? <Text style={styles.stepTime}>{Math.ceil(step.durationSeconds / 60)} min</Text> : null}{step.technique ? <Text style={styles.technique}>Technique: {step.technique}</Text> : null}</View>
              </View>
            ))}</View>
          </View>
          <Button label="Start cook mode" onPress={() => router.push({ pathname: '/cook/[id]', params: { id: recipe.id } })} style={styles.cookButton} />
        </View>
      </Screen>
      <IngredientActionSheet
        key={`${selectedIngredient?.id ?? 'none'}-${sheetOpen ? 'open' : 'closed'}`}
        recipe={recipe}
        ingredient={selectedIngredient}
        visible={sheetOpen}
        onClose={() => setSheetOpen(false)}
        onAdapt={(quantity, unit) => selectedIngredient ? adaptByIngredient(recipe.id, selectedIngredient.id, quantity, unit).error : 'Select an ingredient.'}
        onSubstitute={(option) => selectedIngredient ? applySubstitution(recipe.id, selectedIngredient.id, option).error : 'Select an ingredient.'}
        onManualEdit={() => {
          setSheetOpen(false);
          router.push({ pathname: '/edit-recipe/[id]', params: { id: recipe.id } });
        }}
        unitSystem={state.preferences.unitSystem}
      />
    </View>
  );
}

function QuickAction({ icon, label, onPress }: { icon: React.ReactNode; label: string; onPress: () => void }) {
  return <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [styles.quickAction, pressed && styles.pressed]}>{icon}<Text style={styles.quickLabel}>{label}</Text></Pressable>;
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  screen: { paddingBottom: spacing.xxxl },
  notFound: { flexGrow: 1, justifyContent: 'center', padding: spacing.xl },
  hero: { height: 330, position: 'relative' },
  image: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, backgroundColor: colors.surfaceMuted },
  overlayButton: { position: 'absolute', top: spacing.lg, width: 46, height: 46, borderRadius: 23, backgroundColor: 'rgba(255,255,255,0.94)', alignItems: 'center', justifyContent: 'center', ...shadow },
  back: { left: spacing.lg },
  save: { right: spacing.lg },
  content: { padding: spacing.xl },
  source: { ...typography.label, color: colors.accent, textTransform: 'uppercase', fontSize: 11 },
  photoCredit: { ...typography.small, color: colors.inkMuted, marginTop: spacing.xs, textDecorationLine: 'underline' },
  title: { ...typography.display, marginTop: spacing.sm },
  description: { ...typography.body, color: colors.inkMuted, marginTop: spacing.md },
  metaRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.lg, marginVertical: spacing.xl },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  metaValue: { ...typography.small, color: colors.ink, textTransform: 'capitalize', fontWeight: '600' },
  adaptCard: { backgroundColor: colors.surface, borderRadius: radii.lg, borderWidth: 1, borderColor: colors.line, padding: spacing.lg, marginTop: spacing.lg, ...shadow },
  adaptHeadingRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  adaptIcon: { width: 44, height: 44, borderRadius: 15, backgroundColor: colors.accentSoft, alignItems: 'center', justifyContent: 'center' },
  adaptHeadingCopy: { flex: 1 },
  adaptTitle: typography.heading,
  adaptSubtitle: typography.small,
  adaptButton: { marginTop: spacing.lg },
  quickGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginTop: spacing.md },
  quickAction: { width: '31%', minWidth: 92, flexGrow: 1, minHeight: 72, borderRadius: radii.md, backgroundColor: colors.surfaceMuted, alignItems: 'center', justifyContent: 'center', padding: spacing.sm, gap: 5 },
  pressed: { opacity: 0.65 },
  quickLabel: { ...typography.small, color: colors.ink, textAlign: 'center', fontWeight: '600' },
  section: { marginTop: spacing.xxl },
  sectionHeading: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  sectionTitle: typography.title,
  tapHint: { ...typography.small, color: colors.accent },
  ingredients: { marginTop: spacing.md },
  steps: { gap: spacing.xl, marginTop: spacing.xl },
  step: { flexDirection: 'row', gap: spacing.lg },
  stepNumber: { width: 34, height: 34, borderRadius: 17, backgroundColor: colors.herb, alignItems: 'center', justifyContent: 'center' },
  stepNumberText: { ...typography.label, color: colors.surface },
  stepCopy: { flex: 1, paddingTop: 4 },
  stepText: typography.body,
  stepTime: { ...typography.label, color: colors.accent, marginTop: spacing.sm },
  technique: { ...typography.small, color: colors.herb, marginTop: spacing.xs, textTransform: 'capitalize' },
  cookButton: { marginTop: spacing.xxl, backgroundColor: colors.herb },
});
