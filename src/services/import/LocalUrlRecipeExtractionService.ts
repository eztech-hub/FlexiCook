import { z } from 'zod';
import { recipeSchema, type Recipe } from '@/domain/recipe';
import { runtimeConfig } from '@/config/runtime';
import { linkInstructionIngredients, parseIngredientLine } from './normalizeRecipe';
import type { RecipeUrlExtractionService, UrlExtractionResult } from './RecipeImportService';

const extractedRecipeDocumentSchema = z.object({
  title: z.string().min(1),
  description: z.string().optional(),
  imageUrl: z.string().optional(),
  creator: z.string().optional(),
  servings: z.number().positive().optional(),
  prepTimeMinutes: z.number().int().nonnegative().optional(),
  cookTimeMinutes: z.number().int().nonnegative().optional(),
  cuisine: z.array(z.string()).optional(),
  tags: z.array(z.string()).optional(),
  ingredients: z.array(z.string().min(1)).min(1),
  instructions: z.array(z.string().min(1)).min(1),
});

const localExtractionResponseSchema = z.object({
  document: extractedRecipeDocumentSchema,
  warnings: z.array(z.string()).optional(),
});

export const recipeFromExtractedDocument = (
  input: z.infer<typeof extractedRecipeDocumentSchema>,
): Recipe => {
  const ingredients = input.ingredients.map(parseIngredientLine);
  const now = new Date().toISOString();
  return recipeSchema.parse({
    id: `web-${Date.now()}`,
    title: input.title,
    description: input.description,
    imageUrl: input.imageUrl,
    source: { type: 'web', creator: input.creator },
    servings: input.servings,
    ingredients,
    instructions: input.instructions.map((instruction, index) => ({
      id: `step-${index + 1}`,
      order: index + 1,
      ...linkInstructionIngredients(instruction, ingredients),
    })),
    prepTimeMinutes: input.prepTimeMinutes,
    cookTimeMinutes: input.cookTimeMinutes,
    cuisine: input.cuisine,
    tags: input.tags,
    difficulty: 'beginner',
    createdAt: now,
    updatedAt: now,
  });
};

export class LocalUrlRecipeExtractionService implements RecipeUrlExtractionService {
  constructor(private readonly endpoint = runtimeConfig.localImportEndpoint) {}

  async extract(url: string): Promise<UrlExtractionResult> {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15_000);
    try {
      const response = await fetch(`${this.endpoint}/extract`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url }),
        signal: controller.signal,
      });
      const payload: unknown = await response.json().catch(() => null);
      if (!response.ok) {
        const message =
          payload && typeof payload === 'object' && 'error' in payload && typeof payload.error === 'string'
            ? payload.error
            : 'The local URL extractor could not read this page.';
        throw new Error(message);
      }
      const parsed = localExtractionResponseSchema.safeParse(payload);
      if (!parsed.success) throw new Error('The local extractor returned malformed recipe data.');
      return {
        recipe: recipeFromExtractedDocument(parsed.data.document),
        confidence: 0.92,
        warnings: parsed.data.warnings ?? [],
      };
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') {
        throw new Error('The local URL extractor timed out after 15 seconds.');
      }
      if (error instanceof TypeError) {
        throw new Error(
          'The local URL extractor is not running. Start FlexiCook with “npm run local:web”, or paste the recipe text as a fallback.',
        );
      }
      throw error;
    } finally {
      clearTimeout(timeout);
    }
  }
}
