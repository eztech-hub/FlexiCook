import type {
  Recipe,
  RecipeAdaptation,
  RecipeConstraints,
  SubstitutionOption,
} from '@/domain/recipe';

export type RecipeImportInput =
  | { type: 'text'; text: string }
  | { type: 'url'; url: string; fallbackText?: string }
  | { type: 'image'; uri: string };

export interface RecipeAIService {
  extractRecipe(input: RecipeImportInput): Promise<Recipe>;
  suggestSubstitutions(recipe: Recipe, ingredientId: string): Promise<SubstitutionOption[]>;
  adaptRecipeToConstraints(
    recipe: Recipe,
    constraints: RecipeConstraints,
  ): Promise<RecipeAdaptation>;
  explainTechnique(technique: string, context: string): Promise<string>;
}

export class RecipeAIError extends Error {
  constructor(
    message: string,
    readonly code: 'timeout' | 'malformed-response' | 'unsupported' | 'unavailable',
  ) {
    super(message);
    this.name = 'RecipeAIError';
  }
}
