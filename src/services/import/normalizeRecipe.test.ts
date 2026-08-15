import { describe, expect, it } from 'vitest';
import { recipeSchema } from '@/domain/recipe';
import { LocalRecipeRepository } from '@/services/recipes/LocalRecipeRepository';
import { spicyCoconutShrimp } from '@/data/seedRecipes';
import { adaptRecipeByIngredient, applyAdaptationToVersion, createVersionState } from '@/engine/adaptRecipe';
import { inferScalingBehavior, normalizeRecipe, parseIngredientLine, parseRecipeText } from './normalizeRecipe';
import { renderInstructionText } from '@/engine/renderInstruction';

describe('recipe normalization and schema validation', () => {
  it('parses structured ingredient quantities and preparation', () => {
    const ingredient = parseIngredientLine('1 1/2 cups coconut milk, divided', 0);
    expect(ingredient.quantity).toBe(1.5);
    expect(ingredient.unit).toBe('cup');
    expect(ingredient.name).toBe('coconut milk');
    expect(ingredient.preparation).toBe('divided');
  });

  it('infers safe scaling behaviors', () => {
    expect(inferScalingBehavior('fine sea salt')).toBe('limited');
    expect(inferScalingBehavior('bay leaves')).toBe('fixed');
    expect(inferScalingBehavior('large eggs')).toBe('nonlinear');
    expect(inferScalingBehavior('chicken thighs')).toBe('linear');
  });

  it('parses a headed text recipe into a valid schema', () => {
    const result = parseRecipeText(`Lemon Pasta\nIngredients\n12 oz pasta\n2 tbsp olive oil\n3 cloves garlic\nInstructions\nBoil the pasta.\nWarm the oil and garlic.`);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.recipe.title).toBe('Lemon Pasta');
      expect(result.recipe.ingredients[0]?.quantity).toBe(12);
      expect(recipeSchema.safeParse(result.recipe).success).toBe(true);
    }
  });

  it('rejects recipes that store ingredients only as raw strings', () => {
    const malformed = { ...spicyCoconutShrimp, ingredients: ['16 oz shrimp'] };
    const result = normalizeRecipe(malformed);
    expect(result.success).toBe(false);
  });

  it('requires explicit sections when confidence is low', () => {
    const result = parseRecipeText('shrimp, oil, garlic\ncook it all together');
    expect(result.success).toBe(false);
  });

  it('links imported instruction ingredients so later adaptations update the step', () => {
    const parsed = parseRecipeText(`Lemon Pasta\nIngredients\n12 oz pasta\n2 tbsp olive oil\nInstructions\nBoil 12 oz pasta.\nWarm 2 tbsp olive oil.`);
    expect(parsed.success).toBe(true);
    if (!parsed.success) return;
    const adaptation = adaptRecipeByIngredient({
      recipe: parsed.recipe,
      anchorIngredientId: 'ingredient-1',
      targetQuantity: 24,
      targetUnit: 'oz',
    });
    expect(adaptation.adaptedRecipe.instructions[0]?.ingredientRefs).toEqual(['ingredient-1']);
    expect(renderInstructionText(adaptation.adaptedRecipe, adaptation.adaptedRecipe.instructions[0]!)).toContain('24 oz pasta');
  });
});

describe('adapted version persistence boundary', () => {
  it('persists and reloads a structured working version', async () => {
    const repository = new LocalRecipeRepository();
    const initial = createVersionState(spicyCoconutShrimp);
    const adaptation = adaptRecipeByIngredient({ recipe: spicyCoconutShrimp, anchorIngredientId: 'shrimp', targetQuantity: 24, targetUnit: 'oz' });
    const version = applyAdaptationToVersion(initial, adaptation);
    await repository.saveVersion(version);
    const loaded = await repository.getById(spicyCoconutShrimp.id);
    expect(loaded?.ingredients.find((ingredient) => ingredient.id === 'shrimp')?.quantity).toBe(24);
    expect(recipeSchema.safeParse(loaded).success).toBe(true);
  });
});
