import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { Bookmark, Clock, Gauge } from 'lucide-react-native';
import type { Recipe } from '@/domain/recipe';
import { getTotalTime } from '@/domain/recipe';
import { resolveRecipeImage } from '@/ui/recipeImages';
import { colors, radii, shadow, spacing, typography } from '@/ui/theme';

type RecipeCardProps = {
  recipe: Recipe;
  saved?: boolean;
  onPress: () => void;
  onSave: () => void;
  compact?: boolean;
};

export function RecipeCard({ recipe, saved = false, onPress, onSave, compact = false }: RecipeCardProps) {
  const category = recipe.cuisine?.[0] ?? recipe.tags?.[0] ?? 'Flexible';
  return (
    <View style={[styles.card, compact ? styles.compact : styles.standard]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${recipe.title}, ${getTotalTime(recipe)} minutes, ${recipe.difficulty ?? 'flexible'}`}
        onPress={onPress}
        style={({ pressed }) => [
          styles.cardAction,
          compact && styles.compactAction,
          pressed && styles.pressed,
        ]}
      >
        <View style={[styles.imageWrap, compact && styles.compactImageWrap]}>
          <Image
            source={resolveRecipeImage(recipe.imageUrl)}
            style={[styles.image, compact && styles.compactImage]}
            contentFit="cover"
            transition={180}
          />
        </View>
        <View style={[styles.body, compact && styles.compactBody]}>
          <Text style={styles.eyebrow} numberOfLines={1}>{category}</Text>
          <Text style={styles.title} numberOfLines={2}>{recipe.title}</Text>
          <View style={styles.metaRow}>
            <View style={styles.meta}><Clock size={14} color={colors.inkMuted} /><Text style={styles.metaText}>{getTotalTime(recipe)} min</Text></View>
            <View style={styles.meta}><Gauge size={14} color={colors.inkMuted} /><Text style={styles.metaText}>{recipe.difficulty ?? 'Flexible'}</Text></View>
          </View>
          {recipe.nutrition?.proteinGrams ? (
            <Text style={styles.nutrition}>{Math.round(recipe.nutrition.proteinGrams)}g protein</Text>
          ) : null}
        </View>
      </Pressable>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={saved ? `Remove ${recipe.title} from saved recipes` : `Save ${recipe.title}`}
        accessibilityState={{ selected: saved }}
        hitSlop={8}
        onPress={onSave}
        style={styles.saveButton}
      >
        <Bookmark size={19} color={saved ? colors.accent : colors.ink} fill={saved ? colors.accent : 'transparent'} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.surface, borderRadius: radii.lg, overflow: 'hidden', borderWidth: 1, borderColor: colors.line, ...shadow },
  standard: { width: 274 },
  compact: { width: '100%', minHeight: 132 },
  cardAction: { flex: 1 },
  compactAction: { flexDirection: 'row' },
  pressed: { opacity: 0.82, transform: [{ scale: 0.99 }] },
  imageWrap: { position: 'relative' },
  image: { width: '100%', height: 166, backgroundColor: colors.surfaceMuted },
  compactImageWrap: { width: 132 },
  compactImage: { height: 132 },
  saveButton: { position: 'absolute', top: spacing.md, right: spacing.md, width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.94)', alignItems: 'center', justifyContent: 'center' },
  body: { padding: spacing.lg, flex: 1 },
  compactBody: { paddingRight: 56 },
  eyebrow: { ...typography.label, color: colors.accent, textTransform: 'uppercase', fontSize: 11, marginBottom: 5 },
  title: { ...typography.heading, fontSize: 18, lineHeight: 23 },
  metaRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md, marginTop: spacing.md },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  metaText: { ...typography.small, textTransform: 'capitalize' },
  nutrition: { ...typography.small, color: colors.herb, fontWeight: '700', marginTop: spacing.sm },
});
