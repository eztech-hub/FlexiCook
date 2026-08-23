import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Check, ChevronRight, FolderHeart, Plus } from 'lucide-react-native';
import { Button } from '@/components/Button';
import { EmptyState } from '@/components/EmptyState';
import { RecipeCard } from '@/components/RecipeCard';
import { SavedPostCard } from '@/components/SavedPostCard';
import { Screen } from '@/components/Screen';
import { SearchBar } from '@/components/SearchBar';
import { recipeMatchesSearch } from '@/services/recipes/RecipeRepository';
import { useApp } from '@/state/AppProvider';
import { colors, radii, spacing, typography } from '@/ui/theme';

type SavedMode = 'favorites' | 'posts' | 'recent' | 'collections';

const modeLabels: Record<SavedMode, string> = {
  favorites: 'Recipes',
  posts: 'Posts',
  recent: 'Recent',
  collections: 'Collections',
};

export default function SavedScreen() {
  const params = useLocalSearchParams<{ mode?: string; notice?: string }>();
  const { recipes, state, toggleSaved, createCollection, toggleCollectionRecipe, removePost } = useApp();
  const mode: SavedMode = params.mode === 'posts' || params.mode === 'recent' || params.mode === 'collections' ? params.mode : 'favorites';
  const [query, setQuery] = useState('');
  const [newCollection, setNewCollection] = useState('');
  const [showCreate, setShowCreate] = useState(false);
  const [expandedCollection, setExpandedCollection] = useState<string>();

  const visibleRecipes = useMemo(() => {
    const ids = mode === 'recent' ? state.recentIds : state.savedIds;
    return ids.map((id) => recipes.find((recipe) => recipe.id === id)).filter((recipe) => recipe !== undefined).filter((recipe) => recipeMatchesSearch(recipe, { query }));
  }, [mode, query, recipes, state.recentIds, state.savedIds]);

  const visiblePosts = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    if (!normalizedQuery) return state.savedPosts;
    return state.savedPosts.filter((post) =>
      [post.title, post.creator, post.description, post.url, post.platform]
        .filter((value): value is string => Boolean(value))
        .some((value) => value.toLowerCase().includes(normalizedQuery)),
    );
  }, [query, state.savedPosts]);

  const openRecipe = (id: string) => router.push({ pathname: '/recipe/[id]', params: { id } });
  const submitCollection = () => {
    if (!newCollection.trim()) return;
    createCollection(newCollection);
    setNewCollection('');
    setShowCreate(false);
  };

  return (
    <Screen contentStyle={styles.screen}>
      <View style={styles.header}><View><Text style={styles.title}>Saved</Text><Text style={styles.subtitle}>Your recipes and bookmarked posts.</Text></View>{mode === 'collections' ? <Pressable accessibilityRole="button" accessibilityLabel="Create collection" onPress={() => setShowCreate((value) => !value)} style={styles.addButton}><Plus size={22} color={colors.surface} /></Pressable> : null}</View>
      {params.notice && mode === 'posts' ? <View style={styles.notice}><Text style={styles.noticeText}>{params.notice}</Text></View> : null}
      {showCreate ? <View style={styles.createRow}><TextInput accessibilityLabel="Collection name" placeholder="Collection name" placeholderTextColor={colors.inkMuted} value={newCollection} onChangeText={setNewCollection} onSubmitEditing={submitCollection} style={styles.collectionInput} /><Button label="Create" onPress={submitCollection} style={styles.createButton} /></View> : null}
      <SearchBar value={query} onChangeText={setQuery} placeholder={mode === 'posts' ? 'Search saved posts...' : 'Search your recipes...'} />
      <View style={styles.segmented}>{(['favorites', 'posts', 'recent', 'collections'] as SavedMode[]).map((item) => <Pressable key={item} onPress={() => router.setParams({ mode: item, notice: '' })} style={[styles.segment, mode === item && styles.segmentActive]}><Text style={[styles.segmentLabel, mode === item && styles.segmentLabelActive]}>{modeLabels[item]}</Text></Pressable>)}</View>

      {mode === 'collections' ? (
        <View style={styles.collections}>
          {state.collections.map((collection) => {
            const expanded = expandedCollection === collection.id;
            return <View key={collection.id} style={styles.collectionCard}>
              <Pressable accessibilityRole="button" accessibilityState={{ expanded }} onPress={() => setExpandedCollection(expanded ? undefined : collection.id)} style={styles.collectionHeader}><View style={styles.folder}><FolderHeart size={22} color={colors.herb} /></View><View style={styles.collectionCopy}><Text style={styles.collectionName}>{collection.name}</Text><Text style={styles.collectionCount}>{collection.recipeIds.length} recipe{collection.recipeIds.length === 1 ? '' : 's'}</Text></View><ChevronRight size={21} color={colors.inkMuted} style={{ transform: [{ rotate: expanded ? '90deg' : '0deg' }] }} /></Pressable>
              {expanded ? <View style={styles.collectionChecklist}><Text style={styles.checklistTitle}>Add saved recipes</Text>{state.savedIds.length ? state.savedIds.map((recipeId) => { const recipe = recipes.find((candidate) => candidate.id === recipeId); if (!recipe) return null; const checked = collection.recipeIds.includes(recipeId); return <Pressable key={recipeId} accessibilityRole="checkbox" accessibilityState={{ checked }} onPress={() => toggleCollectionRecipe(collection.id, recipeId)} style={styles.checkRow}><View style={[styles.checkbox, checked && styles.checkboxActive]}>{checked ? <Check size={14} color={colors.surface} /> : null}</View><Text style={styles.checkName}>{recipe.title}</Text></Pressable>; }) : <Text style={styles.emptyInline}>Save a recipe first, then add it here.</Text>}</View> : null}
            </View>;
          })}
        </View>
      ) : mode === 'posts' ? (
        visiblePosts.length ? <View style={styles.list}>{visiblePosts.map((post) => <SavedPostCard key={post.id} post={post} onRemove={() => removePost(post.id)} />)}</View> : <EmptyState title="No saved posts yet" message="Paste an Instagram, TikTok, YouTube, or recipe link to keep the original post close." actionLabel="Save a post" onAction={() => router.push('/(tabs)/import')} />
      ) : visibleRecipes.length ? (
        <View style={styles.list}>{visibleRecipes.map((recipe) => <RecipeCard key={recipe.id} recipe={recipe} compact saved={state.savedIds.includes(recipe.id)} onPress={() => openRecipe(recipe.id)} onSave={() => toggleSaved(recipe.id)} />)}</View>
      ) : (
        <EmptyState title={mode === 'recent' ? 'Nothing cooked yet' : 'Your recipe box is empty'} message={mode === 'recent' ? 'Recipes you open will appear here for quick access.' : 'Tap the bookmark on any recipe to keep it close.'} actionLabel="Discover recipes" onAction={() => router.push('/(tabs)')} />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  screen: { padding: spacing.xl, paddingBottom: spacing.xxxl },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: spacing.xl },
  title: typography.display,
  subtitle: { ...typography.small, marginTop: 2 },
  notice: { backgroundColor: colors.herbSoft, borderRadius: radii.md, padding: spacing.md, marginBottom: spacing.lg },
  noticeText: { ...typography.small, color: colors.herb },
  addButton: { width: 46, height: 46, borderRadius: 16, backgroundColor: colors.herb, alignItems: 'center', justifyContent: 'center' },
  createRow: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.lg },
  collectionInput: { ...typography.body, flex: 1, minHeight: 52, borderRadius: radii.md, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.surface, paddingHorizontal: spacing.lg },
  createButton: { minWidth: 105 },
  segmented: { flexDirection: 'row', backgroundColor: colors.surfaceMuted, borderRadius: radii.md, padding: 4, marginVertical: spacing.xl },
  segment: { flex: 1, minHeight: 42, borderRadius: radii.sm, alignItems: 'center', justifyContent: 'center' },
  segmentActive: { backgroundColor: colors.surface },
  segmentLabel: { ...typography.label, textTransform: 'capitalize', color: colors.inkMuted },
  segmentLabelActive: { color: colors.ink },
  list: { gap: spacing.lg },
  collections: { gap: spacing.md },
  collectionCard: { backgroundColor: colors.surface, borderRadius: radii.lg, borderWidth: 1, borderColor: colors.line, overflow: 'hidden' },
  collectionHeader: { minHeight: 82, flexDirection: 'row', alignItems: 'center', padding: spacing.lg, gap: spacing.md },
  folder: { width: 46, height: 46, borderRadius: 15, backgroundColor: colors.herbSoft, alignItems: 'center', justifyContent: 'center' },
  collectionCopy: { flex: 1 },
  collectionName: typography.heading,
  collectionCount: typography.small,
  collectionChecklist: { padding: spacing.lg, paddingTop: 0, borderTopWidth: 1, borderTopColor: colors.line },
  checklistTitle: { ...typography.label, marginVertical: spacing.md },
  checkRow: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  checkbox: { width: 23, height: 23, borderRadius: 7, borderWidth: 1.5, borderColor: colors.line, alignItems: 'center', justifyContent: 'center' },
  checkboxActive: { backgroundColor: colors.herb, borderColor: colors.herb },
  checkName: { ...typography.body, flex: 1 },
  emptyInline: typography.small,
});
