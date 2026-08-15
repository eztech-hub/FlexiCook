import { z } from 'zod';
import {
  ingredientSchema,
  instructionStepSchema,
  recipeSchema,
  substitutionOptionSchema,
  type Recipe,
  type RecipeConstraints,
  type SubstitutionOption,
} from '@/domain/recipe';
import { runtimeConfig } from '@/config/runtime';
import { adaptRecipeToConstraints } from '@/engine/constraints';
import { getSubstitutionOptions } from '@/engine/substitutions';
import { inferScalingBehavior, linkInstructionIngredients } from '@/services/import/normalizeRecipe';
import { LocalRecipeAIService } from './LocalRecipeAIService';
import {
  RecipeAIError,
  type RecipeAIService,
  type RecipeImportInput,
} from './RecipeAIService';

const ollamaResponseSchema = z.object({
  message: z.object({ content: z.string() }),
});

const recipeDraftSchema = recipeSchema
  .omit({ id: true, source: true, createdAt: true, updatedAt: true })
  .extend({
    ingredients: z.array(ingredientSchema.partial({ id: true })).min(1),
    instructions: z.array(instructionStepSchema.partial({ id: true, order: true })).min(1),
  });

const substitutionResponseSchema = z.object({
  options: z.array(substitutionOptionSchema).max(5),
});

export class OllamaRecipeAIService implements RecipeAIService {
  private readonly fallback = new LocalRecipeAIService();

  private async chat(prompt: string, json = false): Promise<string> {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 60_000);
    try {
      const response = await fetch(`${runtimeConfig.localImportEndpoint}/ollama/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: runtimeConfig.ollamaModel,
          messages: [{ role: 'user', content: prompt }],
          format: json ? 'json' : undefined,
        }),
        signal: controller.signal,
      });
      const payload: unknown = await response.json().catch(() => null);
      if (!response.ok) {
        const message =
          payload && typeof payload === 'object' && 'error' in payload && typeof payload.error === 'string'
            ? payload.error
            : 'The local Ollama model did not respond.';
        throw new RecipeAIError(message, 'unavailable');
      }
      const parsed = ollamaResponseSchema.safeParse(payload);
      if (!parsed.success) throw new RecipeAIError('Ollama returned a malformed response.', 'malformed-response');
      return parsed.data.message.content.trim();
    } catch (error) {
      if (error instanceof RecipeAIError) throw error;
      if (error instanceof Error && error.name === 'AbortError') {
        throw new RecipeAIError('The local Ollama request timed out.', 'timeout');
      }
      throw new RecipeAIError(
        'Ollama is unavailable. Start it locally or switch EXPO_PUBLIC_RECIPE_AI_PROVIDER to local-rules.',
        'unavailable',
      );
    } finally {
      clearTimeout(timeout);
    }
  }

  async extractRecipe(input: RecipeImportInput): Promise<Recipe> {
    if (input.type === 'image') return this.fallback.extractRecipe(input);
    const sourceText = input.type === 'text' ? input.text : input.fallbackText;
    if (!sourceText) return this.fallback.extractRecipe(input);
    const content = await this.chat(
      `Extract this recipe into JSON. Return only an object with title, optional description, optional servings, ingredients, instructions, optional prepTimeMinutes, optional cookTimeMinutes, optional cuisine, optional tags, and optional difficulty. Ingredients must be objects with name, optional numeric quantity, optional unit, optional preparation, isPrimaryIngredient, and scalingBehavior. Allowed units: tsp, tbsp, cup, fl-oz, ml, L, oz, lb, g, kg, clove, can, piece, pinch. Instructions must be objects with text and optional durationSeconds, technique, and beginnerExplanation. Do not calculate or rescale quantities.\n\n${sourceText}`,
      true,
    );
    let raw: unknown;
    try {
      raw = JSON.parse(content);
    } catch {
      throw new RecipeAIError('Ollama returned invalid recipe JSON.', 'malformed-response');
    }
    const draftResult = recipeDraftSchema.safeParse(raw);
    if (!draftResult.success) {
      throw new RecipeAIError(
        `Ollama recipe data failed validation: ${draftResult.error.issues[0]?.message ?? 'unknown issue'}`,
        'malformed-response',
      );
    }
    const now = new Date().toISOString();
    const ingredients = draftResult.data.ingredients.map((ingredient, index) => ({
      ...ingredient,
      id: ingredient.id ?? `ingredient-${index + 1}`,
      scalingBehavior: ingredient.scalingBehavior ?? inferScalingBehavior(ingredient.name),
      isPrimaryIngredient: ingredient.isPrimaryIngredient ?? index === 0,
    }));
    return recipeSchema.parse({
      ...draftResult.data,
      id: `ollama-${Date.now()}`,
      source: input.type === 'url' ? { type: 'web', url: input.url } : { type: 'manual' },
      ingredients,
      instructions: draftResult.data.instructions.map((instruction, index) => {
        const linked = linkInstructionIngredients(instruction.text, ingredients);
        return {
          ...instruction,
          ...linked,
          id: instruction.id ?? `step-${index + 1}`,
          order: instruction.order ?? index + 1,
          beginnerExplanation: instruction.beginnerExplanation ?? linked.beginnerExplanation,
          technique: instruction.technique ?? linked.technique,
        };
      }),
      createdAt: now,
      updatedAt: now,
    });
  }

  async suggestSubstitutions(recipe: Recipe, ingredientId: string): Promise<SubstitutionOption[]> {
    const ingredient = recipe.ingredients.find((candidate) => candidate.id === ingredientId);
    if (!ingredient) return [];
    try {
      const content = await this.chat(
        `Suggest up to 4 practical substitutes for ${ingredient.name} in ${recipe.title}. Return JSON as {"options":[{"ingredientName":"...","quantityMultiplier":1,"compatibility":"excellent|good|acceptable","flavorImpact":"..."}]}. Do not change unrelated recipe quantities.`,
        true,
      );
      return substitutionResponseSchema.parse(JSON.parse(content)).options;
    } catch {
      return getSubstitutionOptions(recipe, ingredientId);
    }
  }

  async adaptRecipeToConstraints(recipe: Recipe, constraints: RecipeConstraints) {
    return adaptRecipeToConstraints(recipe, constraints);
  }

  async explainTechnique(technique: string, context: string): Promise<string> {
    try {
      return await this.chat(
        `Explain the cooking technique “${technique}” to a beginner in two concise sentences for this context: ${context}`,
      );
    } catch {
      return this.fallback.explainTechnique(technique, context);
    }
  }
}
