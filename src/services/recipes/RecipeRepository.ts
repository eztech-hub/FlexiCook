import type { Recipe, RecipeVersionState } from '@/domain/recipe';

export type RecipeSearchFilters = {
  query?: string;
  tag?: string;
  maxMinutes?: number;
  difficulty?: Recipe['difficulty'];
};

export interface RecipeRepository {
  list(filters?: RecipeSearchFilters): Promise<Recipe[]>;
  getById(id: string): Promise<Recipe | null>;
  saveImported(recipe: Recipe): Promise<void>;
  saveVersion(state: RecipeVersionState): Promise<void>;
}

export const recipeMatchesSearch = (recipe: Recipe, filters: RecipeSearchFilters): boolean => {
  const query = filters.query?.trim().toLowerCase();
  const searchable = [
    recipe.title,
    recipe.description,
    ...(recipe.cuisine ?? []),
    ...(recipe.tags ?? []),
    ...recipe.ingredients.map((ingredient) => ingredient.name),
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();

  if (query && !searchable.includes(query)) return false;
  if (filters.tag && !searchable.includes(filters.tag.toLowerCase())) return false;
  if (
    filters.maxMinutes &&
    (recipe.prepTimeMinutes ?? 0) + (recipe.cookTimeMinutes ?? 0) > filters.maxMinutes
  ) {
    return false;
  }
  if (filters.difficulty && recipe.difficulty !== filters.difficulty) return false;
  return true;
};
