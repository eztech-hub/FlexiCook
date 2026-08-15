import type { Recipe, RecipeConstraints, SubstitutionOption } from '@/domain/recipe';
import { adaptRecipeToConstraints } from '@/engine/constraints';
import { getSubstitutionOptions } from '@/engine/substitutions';
import { parseRecipeText } from '@/services/import/normalizeRecipe';
import {
  RecipeAIError,
  type RecipeAIService,
  type RecipeImportInput,
} from './RecipeAIService';

const techniqueExplanations: Record<string, string> = {
  deglaze:
    'Pour liquid into the hot pan and scrape the browned bits from the bottom. Those bits dissolve into the sauce and add flavor.',
  reduce:
    'Simmer uncovered so water evaporates and the sauce thickens. Stir occasionally and watch for a light coating on your spoon.',
  sear:
    'Cook over medium-high heat without moving the food too soon. This gives the surface time to brown.',
};

export class LocalRecipeAIService implements RecipeAIService {
  async extractRecipe(input: RecipeImportInput): Promise<Recipe> {
    if (input.type === 'image') {
      throw new RecipeAIError(
        'Image understanding needs an optional local vision model. Paste the visible recipe text for now.',
        'unavailable',
      );
    }
    const text = input.type === 'text' ? input.text : input.fallbackText;
    if (!text) {
      throw new RecipeAIError(
        'The local rules engine needs recipe text. Start the local URL extractor or paste the caption as a fallback.',
        'unsupported',
      );
    }
    const result = parseRecipeText(text);
    if (!result.success) throw new RecipeAIError(result.errors.join(' '), 'malformed-response');
    return {
      ...result.recipe,
      source: input.type === 'url' ? { type: 'web', url: input.url } : { type: 'manual' },
    };
  }

  async suggestSubstitutions(
    recipe: Recipe,
    ingredientId: string,
  ): Promise<SubstitutionOption[]> {
    return getSubstitutionOptions(recipe, ingredientId);
  }

  async adaptRecipeToConstraints(recipe: Recipe, constraints: RecipeConstraints) {
    return adaptRecipeToConstraints(recipe, constraints);
  }

  async explainTechnique(technique: string, context: string): Promise<string> {
    return (
      techniqueExplanations[technique.toLowerCase()] ??
      `${technique} is used here to improve texture and flavor. ${context}`
    );
  }
}
