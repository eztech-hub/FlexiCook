import type { Recipe, RecipeVersionState } from '@/domain/recipe';
import { seedRecipes } from '@/data/seedRecipes';
import {
  recipeMatchesSearch,
  type RecipeRepository,
  type RecipeSearchFilters,
} from './RecipeRepository';

export class LocalRecipeRepository implements RecipeRepository {
  private imported: Recipe[] = [];

  private versions = new Map<string, RecipeVersionState>();

  async list(filters: RecipeSearchFilters = {}): Promise<Recipe[]> {
    return [...this.imported, ...seedRecipes].filter((recipe) => recipeMatchesSearch(recipe, filters));
  }

  async getById(id: string): Promise<Recipe | null> {
    return (
      this.versions.get(id)?.workingRecipe ??
      this.imported.find((recipe) => recipe.id === id) ??
      seedRecipes.find((recipe) => recipe.id === id) ??
      null
    );
  }

  async saveImported(recipe: Recipe): Promise<void> {
    this.imported = [recipe, ...this.imported.filter((candidate) => candidate.id !== recipe.id)];
  }

  async saveVersion(state: RecipeVersionState): Promise<void> {
    this.versions.set(state.originalRecipe.id, state);
  }
}
