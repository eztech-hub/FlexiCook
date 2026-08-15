import { recipeSchema, type Recipe, type RecipeVersionState } from '@/domain/recipe';
import { normalizeRecipe } from '@/services/import/normalizeRecipe';
import { supabase } from '@/services/supabase/client';
import { recipeMatchesSearch, type RecipeRepository, type RecipeSearchFilters } from './RecipeRepository';

type IngredientRow = {
  id: string;
  external_id: string;
  name: string;
  quantity: number | null;
  unit: Recipe['ingredients'][number]['unit'] | null;
  display_quantity: string | null;
  preparation: string | null;
  optional: boolean;
  category: string | null;
  is_primary: boolean;
  scaling_behavior: Recipe['ingredients'][number]['scalingBehavior'];
  position: number;
  substitution_options: unknown;
};

type StepRow = {
  id: string;
  external_id: string;
  position: number;
  text: string;
  ingredient_refs: string[] | null;
  duration_seconds: number | null;
  technique: string | null;
  beginner_explanation: string | null;
};

type SourceRow = { source_type: NonNullable<Recipe['source']>['type']; url: string | null; creator: string | null };

type RecipeRow = {
  id: string;
  title: string;
  description: string | null;
  image_url: string | null;
  servings: number | null;
  prep_time_minutes: number | null;
  cook_time_minutes: number | null;
  cuisine: string[] | null;
  tags: string[] | null;
  difficulty: Recipe['difficulty'] | null;
  nutrition: Recipe['nutrition'] | null;
  created_at: string;
  updated_at: string;
  recipe_ingredients: IngredientRow[];
  recipe_steps: StepRow[];
  recipe_sources: SourceRow[];
};

const mapRow = (row: RecipeRow): Recipe | null => {
  const source = row.recipe_sources[0];
  const normalized = normalizeRecipe({
    id: row.id,
    title: row.title,
    description: row.description ?? undefined,
    imageUrl: row.image_url ?? undefined,
    source: source
      ? { type: source.source_type, url: source.url ?? undefined, creator: source.creator ?? undefined }
      : undefined,
    servings: row.servings ?? undefined,
    ingredients: [...row.recipe_ingredients]
      .sort((a, b) => a.position - b.position)
      .map((ingredient) => ({
        id: ingredient.external_id,
        name: ingredient.name,
        quantity: ingredient.quantity ?? undefined,
        unit: ingredient.unit ?? undefined,
        displayQuantity: ingredient.display_quantity ?? undefined,
        preparation: ingredient.preparation ?? undefined,
        optional: ingredient.optional,
        category: ingredient.category ?? undefined,
        isPrimaryIngredient: ingredient.is_primary,
        scalingBehavior: ingredient.scaling_behavior,
        substitutionOptions: ingredient.substitution_options ?? undefined,
      })),
    instructions: [...row.recipe_steps]
      .sort((a, b) => a.position - b.position)
      .map((step) => ({
        id: step.external_id,
        order: step.position,
        text: step.text,
        ingredientRefs: step.ingredient_refs ?? undefined,
        durationSeconds: step.duration_seconds ?? undefined,
        technique: step.technique ?? undefined,
        beginnerExplanation: step.beginner_explanation ?? undefined,
      })),
    prepTimeMinutes: row.prep_time_minutes ?? undefined,
    cookTimeMinutes: row.cook_time_minutes ?? undefined,
    cuisine: row.cuisine ?? undefined,
    tags: row.tags ?? undefined,
    difficulty: row.difficulty ?? undefined,
    nutrition: row.nutrition ?? undefined,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  });
  return normalized.success ? normalized.recipe : null;
};

export class SupabaseRecipeRepository implements RecipeRepository {
  private get client() {
    if (!supabase) throw new Error('Supabase is not configured.');
    return supabase;
  }

  async list(filters: RecipeSearchFilters = {}): Promise<Recipe[]> {
    const { data, error } = await this.client
      .from('recipes')
      .select('*, recipe_ingredients(*), recipe_steps(*), recipe_sources(*)')
      .limit(500);
    if (error) throw error;
    return (data as unknown as RecipeRow[])
      .map(mapRow)
      .filter((recipe): recipe is Recipe => recipe !== null)
      .filter((recipe) => recipeMatchesSearch(recipe, filters));
  }

  async getById(id: string): Promise<Recipe | null> {
    const { data, error } = await this.client
      .from('recipes')
      .select('*, recipe_ingredients(*), recipe_steps(*), recipe_sources(*)')
      .eq('id', id)
      .maybeSingle();
    if (error) throw error;
    return data ? mapRow(data as unknown as RecipeRow) : null;
  }

  async saveImported(recipe: Recipe): Promise<void> {
    const validated = recipeSchema.parse(recipe);
    const { error } = await this.client.rpc('save_recipe', { recipe_payload: validated });
    if (error) throw error;
  }

  async saveVersion(state: RecipeVersionState): Promise<void> {
    const { error } = await this.client.rpc('save_recipe_adaptation', {
      source_recipe_id: state.originalRecipe.id,
      adapted_recipe_payload: recipeSchema.parse(state.workingRecipe),
      history_payload: state.history,
      version_kind: state.version,
    });
    if (error) throw error;
  }
}
