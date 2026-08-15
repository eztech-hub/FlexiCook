import { describe, expect, it } from 'vitest';
import { recipeSchema, type Recipe } from '@/domain/recipe';
import { spicyCoconutShrimp } from '@/data/seedRecipes';
import {
  adaptRecipeByIngredient,
  applyAdaptationToVersion,
  createVersionState,
  restoreOriginalRecipe,
  scaleRecipeByServings,
} from './adaptRecipe';
import { adaptRecipeToConstraints } from './constraints';
import { renderInstructionText } from './renderInstruction';
import { applySubstitution, getSubstitutionOptions } from './substitutions';

const quantityOf = (recipe: Recipe, id: string): number | undefined =>
  recipe.ingredients.find((ingredient) => ingredient.id === id)?.quantity;

describe('ingredient-anchored adaptation', () => {
  it('uses the exact anchor scale factor', () => {
    const adaptation = adaptRecipeByIngredient({
      recipe: spicyCoconutShrimp,
      anchorIngredientId: 'shrimp',
      targetQuantity: 24,
      targetUnit: 'oz',
    });
    expect(adaptation.scaleFactor).toBe(1.5);
    expect(quantityOf(adaptation.adaptedRecipe, 'shrimp')).toBe(24);
    expect(quantityOf(spicyCoconutShrimp, 'shrimp')).toBe(16);
  });

  it('passes the 27 oz shrimp acceptance scenario', () => {
    const adaptation = adaptRecipeByIngredient({
      recipe: spicyCoconutShrimp,
      anchorIngredientId: 'shrimp',
      targetQuantity: 27,
      targetUnit: 'oz',
    });
    expect(adaptation.scaleFactor).toBe(27 / 16);
    expect(quantityOf(adaptation.adaptedRecipe, 'coconut-milk')).toBe(13.5 * (27 / 16));
    expect(quantityOf(adaptation.adaptedRecipe, 'gochujang')).toBeLessThan(2 * (27 / 16));
    expect(quantityOf(adaptation.adaptedRecipe, 'garlic')).toBe(2 * (27 / 16));
    expect(adaptation.changes[0]?.message).toContain('27 oz');
    const sauceStep = adaptation.adaptedRecipe.instructions.find((step) => step.id === 'shrimp-step-4');
    expect(sauceStep).toBeDefined();
    expect(renderInstructionText(adaptation.adaptedRecipe, sauceStep!)).toContain(
      '22¾ oz coconut milk',
    );
  });

  it('does not scale fixed ingredients and warns for nonlinear ingredients', () => {
    const recipe: Recipe = {
      ...spicyCoconutShrimp,
      id: 'behaviors',
      ingredients: [
        ...spicyCoconutShrimp.ingredients,
        { id: 'bay', name: 'bay leaf', quantity: 1, unit: 'piece', scalingBehavior: 'fixed' },
        { id: 'egg', name: 'egg', quantity: 1, unit: 'piece', scalingBehavior: 'nonlinear' },
      ],
    };
    const adaptation = adaptRecipeByIngredient({
      recipe,
      anchorIngredientId: 'shrimp',
      targetQuantity: 32,
      targetUnit: 'oz',
    });
    expect(quantityOf(adaptation.adaptedRecipe, 'bay')).toBe(1);
    expect(quantityOf(adaptation.adaptedRecipe, 'egg')).toBe(1);
    expect(adaptation.warnings.join(' ')).toContain('egg');
  });

  it('handles sequential adaptations from the current coherent state', () => {
    const first = adaptRecipeByIngredient({ recipe: spicyCoconutShrimp, anchorIngredientId: 'shrimp', targetQuantity: 24, targetUnit: 'oz' });
    const second = adaptRecipeByIngredient({ recipe: first.adaptedRecipe, anchorIngredientId: 'shrimp', targetQuantity: 12, targetUnit: 'oz' });
    expect(first.scaleFactor).toBe(1.5);
    expect(second.scaleFactor).toBe(0.5);
    expect(quantityOf(second.adaptedRecipe, 'coconut-milk')).toBe(13.5 * 0.75);
  });

  it('scales by servings with the same deterministic rules', () => {
    const adaptation = scaleRecipeByServings(spicyCoconutShrimp, 6);
    expect(adaptation.scaleFactor).toBe(1.5);
    expect(adaptation.adaptedRecipe.servings).toBe(6);
    expect(quantityOf(adaptation.adaptedRecipe, 'shrimp')).toBe(24);
  });

  it('restores the immutable original', () => {
    const initial = createVersionState(spicyCoconutShrimp);
    const adaptation = adaptRecipeByIngredient({ recipe: initial.workingRecipe, anchorIngredientId: 'shrimp', targetQuantity: 27, targetUnit: 'oz' });
    const adapted = applyAdaptationToVersion(initial, adaptation);
    const restored = restoreOriginalRecipe(adapted);
    expect(restored.version).toBe('original');
    expect(restored.history).toEqual([]);
    expect(quantityOf(restored.workingRecipe, 'shrimp')).toBe(16);
  });
});

describe('substitutions and multi-constraint adaptation', () => {
  it('applies apple cider vinegar as a structured replacement', () => {
    const option = getSubstitutionOptions(spicyCoconutShrimp, 'rice-vinegar')[0];
    expect(option?.ingredientName).toBe('apple cider vinegar');
    const adaptation = applySubstitution(spicyCoconutShrimp, 'rice-vinegar', option!);
    const replacement = adaptation.adaptedRecipe.ingredients.find((ingredient) => ingredient.id === 'rice-vinegar');
    expect(replacement?.name).toBe('apple cider vinegar');
    expect(replacement?.quantity).toBe(1);
    expect(adaptation.warnings[0]).toContain('fruitier');
    const finalStep = adaptation.adaptedRecipe.instructions.find((step) => step.id === 'shrimp-step-6');
    expect(renderInstructionText(adaptation.adaptedRecipe, finalStep!)).toContain(
      'apple cider vinegar',
    );
  });

  it('reduces only spicy ingredients for mild preference', () => {
    const adaptation = adaptRecipeToConstraints(spicyCoconutShrimp, { spicePreference: 'mild' });
    expect(quantityOf(adaptation.adaptedRecipe, 'gochujang')).toBe(1.1);
    expect(quantityOf(adaptation.adaptedRecipe, 'paprika')).toBe(1);
    expect(quantityOf(adaptation.adaptedRecipe, 'coconut-milk')).toBe(13.5);
    expect(quantityOf(adaptation.adaptedRecipe, 'rice-vinegar')).toBe(1);
  });

  it('produces one coherent result for several constraints', () => {
    const adaptation = adaptRecipeToConstraints(spicyCoconutShrimp, {
      ingredientAmounts: [{ ingredientId: 'shrimp', quantity: 27, unit: 'oz' }],
      unavailableIngredients: ['rice-vinegar'],
      spicePreference: 'mild',
      skillLevel: 'beginner',
      equipment: ['stovetop'],
    });
    expect(quantityOf(adaptation.adaptedRecipe, 'shrimp')).toBe(27);
    expect(adaptation.adaptedRecipe.ingredients.find((ingredient) => ingredient.id === 'rice-vinegar')?.name).toBe('apple cider vinegar');
    expect(quantityOf(adaptation.adaptedRecipe, 'gochujang')).toBeLessThan(2);
    expect(recipeSchema.safeParse(adaptation.adaptedRecipe).success).toBe(true);
  });

  it('keeps the primary amount stable when another ingredient is capped', () => {
    const adaptation = adaptRecipeToConstraints(spicyCoconutShrimp, {
      ingredientAmounts: [
        { ingredientId: 'shrimp', quantity: 27, unit: 'oz' },
        { ingredientId: 'gochujang', quantity: 1, unit: 'tbsp' },
      ],
      desiredServings: 6,
    });
    expect(quantityOf(adaptation.adaptedRecipe, 'shrimp')).toBe(27);
    expect(quantityOf(adaptation.adaptedRecipe, 'gochujang')).toBe(1);
    expect(adaptation.adaptedRecipe.servings).toBe(6);
    expect(adaptation.scaleFactor).toBe(27 / 16);
    expect(adaptation.warnings.join(' ')).toContain('primary ingredient target');
  });
});
