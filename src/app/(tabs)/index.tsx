import React, { useMemo, useState } from 'react';
import { FlatList, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Sparkles } from 'lucide-react-native';
import { Screen } from '@/components/Screen';
import { SearchBar } from '@/components/SearchBar';
import { Chip } from '@/components/Chip';
import { RecipeCard } from '@/components/RecipeCard';
import { SectionHeader } from '@/components/SectionHeader';
import { EmptyState } from '@/components/EmptyState';
import { filterLabels, homeSections } from '@/data/seedRecipes';
import { recipeMatchesSearch } from '@/services/recipes/RecipeRepository';
import { useApp } from '@/state/AppProvider';
import { colors, radii, spacing, typography } from '@/ui/theme';

export default function HomeScreen() {
  const { recipes, state, toggleSaved } = useApp();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<string>();
  const results = useMemo(() => recipes.filter((recipe) => recipeMatchesSearch(recipe, { query, tag: filter })).slice(0, 40), [filter, query, recipes]);
  const isSearching = Boolean(query || filter);
  const openRecipe = (id: string) => router.push({ pathname: '/recipe/[id]', params: { id } });

  return (
    <Screen contentStyle={styles.screen}>
      <View style={styles.brandRow}>
        <View><Text style={styles.brand}>FlexiCook</Text><Text style={styles.tagline}>Recipes that adapt to you.</Text></View>
        <View style={styles.spark}><Sparkles size={22} color={colors.accent} /></View>
      </View>
      <View style={styles.horizontalPad}><SearchBar value={query} onChangeText={setQuery} /></View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filters}>
        {filterLabels.map((label) => <Chip key={label} label={label} selected={filter === label} onPress={() => setFilter(filter === label ? undefined : label)} />)}
      </ScrollView>
      {isSearching ? (
        <View style={styles.searchResults}>
          <SectionHeader title={`${results.length} recipe${results.length === 1 ? '' : 's'}`} subtitle={filter ? `Filtered by ${filter}` : `Results for “${query}”`} />
          {results.length ? results.map((recipe) => (
            <View key={recipe.id} style={styles.resultCard}><RecipeCard recipe={recipe} compact saved={state.savedIds.includes(recipe.id)} onPress={() => openRecipe(recipe.id)} onSave={() => toggleSaved(recipe.id)} /></View>
          )) : <EmptyState title="No recipes found" message="Try another ingredient, cuisine, or remove a filter." actionLabel="Clear search" onAction={() => { setQuery(''); setFilter(undefined); }} />}
        </View>
      ) : (
        <View>
          <View style={styles.heroCallout}>
            <Text style={styles.heroEyebrow}>THE FLEXICOOK DIFFERENCE</Text>
            <Text style={styles.heroTitle}>Cook for the amount you actually have.</Text>
            <Text style={styles.heroBody}>Tap any ingredient. Enter your amount. The whole recipe adjusts in seconds.</Text>
            <Text accessibilityRole="link" style={styles.heroLink} onPress={() => openRecipe('spicy-coconut-shrimp')}>Try it with Spicy Coconut Shrimp →</Text>
          </View>
          {homeSections.map((section) => {
            const sectionRecipes = section.recipeIds.map((id) => recipes.find((recipe) => recipe.id === id)).filter((recipe) => recipe !== undefined);
            return (
              <View key={section.title} style={styles.section}>
                <View style={styles.horizontalPad}><SectionHeader title={section.title} subtitle={section.subtitle} /></View>
                <FlatList horizontal data={sectionRecipes} keyExtractor={(item) => item.id} showsHorizontalScrollIndicator={false} contentContainerStyle={styles.cardList} renderItem={({ item }) => <RecipeCard recipe={item} saved={state.savedIds.includes(item.id)} onPress={() => openRecipe(item.id)} onSave={() => toggleSaved(item.id)} />} />
              </View>
            );
          })}
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  screen: { paddingTop: spacing.lg, paddingBottom: spacing.xxxl },
  horizontalPad: { paddingHorizontal: spacing.xl },
  brandRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: spacing.xl, marginBottom: spacing.xl },
  brand: { ...typography.display, fontSize: 32, color: colors.herb },
  tagline: { ...typography.small, marginTop: 1 },
  spark: { width: 46, height: 46, borderRadius: 23, backgroundColor: colors.accentSoft, alignItems: 'center', justifyContent: 'center' },
  filters: { gap: spacing.sm, paddingHorizontal: spacing.xl, paddingVertical: spacing.lg },
  heroCallout: { marginHorizontal: spacing.xl, marginTop: spacing.sm, backgroundColor: colors.herb, borderRadius: radii.lg, padding: spacing.xl },
  heroEyebrow: { ...typography.label, color: '#CFE2D6', fontSize: 10 },
  heroTitle: { ...typography.title, color: colors.surface, marginTop: spacing.sm },
  heroBody: { ...typography.body, color: '#E3EEE7', marginTop: spacing.sm },
  heroLink: { ...typography.label, color: '#FFB49C', marginTop: spacing.lg },
  section: { marginTop: spacing.xxl },
  cardList: { gap: spacing.lg, paddingHorizontal: spacing.xl, paddingBottom: spacing.md },
  searchResults: { paddingHorizontal: spacing.xl, marginTop: spacing.md },
  resultCard: { marginBottom: spacing.lg },
});
