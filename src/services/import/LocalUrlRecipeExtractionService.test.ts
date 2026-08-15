import { describe, expect, it } from 'vitest';
import { renderInstructionText } from '@/engine/renderInstruction';
import { recipeFromExtractedDocument } from './LocalUrlRecipeExtractionService';

describe('local JSON-LD recipe mapping', () => {
  it('creates a fully structured recipe with linked instructions', () => {
    const recipe = recipeFromExtractedDocument({
      title: 'Local Lemon Pasta',
      creator: 'Test Kitchen',
      servings: 4,
      ingredients: ['12 oz spaghetti', '2 tbsp olive oil', '3 cloves garlic'],
      instructions: ['Boil 12 oz spaghetti.', 'Warm 2 tbsp olive oil with 3 cloves garlic.'],
      prepTimeMinutes: 5,
      cookTimeMinutes: 15,
      cuisine: ['Italian'],
      tags: ['Quick'],
    });
    expect(recipe.source?.creator).toBe('Test Kitchen');
    expect(recipe.ingredients[0]).toMatchObject({ quantity: 12, unit: 'oz' });
    expect(recipe.instructions[0]?.ingredientRefs).toEqual(['ingredient-1']);
    expect(renderInstructionText(recipe, recipe.instructions[1]!)).toContain('2 tbsp olive oil');
    expect(renderInstructionText(recipe, recipe.instructions[1]!)).toContain('3 cloves garlic');
  });
});
