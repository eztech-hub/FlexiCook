import { describe, expect, it } from 'vitest';

import { recipeSchema } from '@/domain/recipe';

import { globalRecipes } from './globalRecipes';
import { recipePhotoCredits } from './recipePhotoCredits';
import { seedRecipes } from './seedRecipes';

describe('global recipe catalog', () => {
  it('adds exactly 150 distinct, schema-valid recipes', () => {
    expect(globalRecipes).toHaveLength(150);
    expect(seedRecipes).toHaveLength(154);
    expect(new Set(globalRecipes.map((recipe) => recipe.id)).size).toBe(150);
    expect(new Set(globalRecipes.map((recipe) => recipe.title)).size).toBe(150);
    expect(new Set(globalRecipes.map((recipe) => recipe.imageUrl)).size).toBe(150);

    globalRecipes.forEach((recipe) => expect(() => recipeSchema.parse(recipe)).not.toThrow());
  });

  it('includes complete ingredients, instructions, and valid ingredient references', () => {
    globalRecipes.forEach((recipe) => {
      expect(recipe.ingredients.length, recipe.title).toBeGreaterThanOrEqual(5);
      expect(recipe.instructions.length, recipe.title).toBeGreaterThanOrEqual(4);

      const ingredientIds = new Set(recipe.ingredients.map((ingredient) => ingredient.id));
      expect(ingredientIds.size, recipe.title).toBe(recipe.ingredients.length);

      recipe.instructions.forEach((step) => {
        step.ingredientRefs?.forEach((id) => expect(ingredientIds.has(id), `${recipe.title}: ${id}`).toBe(true));
      });
    });
  });

  it('preserves a reusable source and license credit for every global photo', () => {
    expect(recipePhotoCredits).toHaveLength(150);
    expect(new Set(recipePhotoCredits.map((credit) => credit.recipeId)).size).toBe(150);
    expect(recipePhotoCredits.map((credit) => credit.recipeId).sort()).toEqual(globalRecipes.map((recipe) => recipe.id).sort());

    recipePhotoCredits.forEach((credit) => {
      expect(credit.sourceFileUrl).toMatch(/^https:\/\/commons\.wikimedia\.org\/wiki\/File:/);
      expect(credit.license).toMatch(/^(Public domain|CC0|CC BY)/);
      expect(credit.creator.length).toBeGreaterThan(0);
    });
  });
});
