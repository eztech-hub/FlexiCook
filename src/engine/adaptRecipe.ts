import {
  cloneRecipe,
  type Recipe,
  type RecipeAdaptation,
  type RecipeChange,
  type RecipeVersionState,
  type Unit,
} from '@/domain/recipe';
import { formatMeasurement } from './formatMeasurement';
import { convertQuantity } from './unitConversion';

export type AdaptByIngredientInput = {
  recipe: Recipe;
  anchorIngredientId: string;
  targetQuantity: number;
  targetUnit: Unit;
};

const limitedScaleFactor = (scaleFactor: number): number => {
  if (scaleFactor === 1) return 1;
  if (scaleFactor > 1) return Math.min(2.25, 1 + (scaleFactor - 1) * 0.65);
  return Math.max(0.35, 1 - (1 - scaleFactor) * 0.8);
};

const makeAdaptationId = (): string =>
  `adapt-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

export const adaptRecipeByIngredient = ({
  recipe,
  anchorIngredientId,
  targetQuantity,
  targetUnit,
}: AdaptByIngredientInput): RecipeAdaptation => {
  const anchor = recipe.ingredients.find((ingredient) => ingredient.id === anchorIngredientId);
  if (!anchor) throw new Error('The selected ingredient is not part of this recipe.');
  if (anchor.quantity === undefined || !anchor.unit) {
    throw new Error(`${anchor.name} does not have a scalable quantity.`);
  }
  if (!Number.isFinite(targetQuantity) || targetQuantity <= 0) {
    throw new Error('Enter an amount greater than zero.');
  }

  const targetInAnchorUnit = convertQuantity(targetQuantity, targetUnit, anchor.unit);
  const scaleFactor = targetInAnchorUnit / anchor.quantity;
  const adaptedRecipe = cloneRecipe(recipe);
  const changes: RecipeChange[] = [];
  const warnings: string[] = [];

  adaptedRecipe.ingredients = adaptedRecipe.ingredients.map((ingredient) => {
    if (ingredient.quantity === undefined) return ingredient;
    const beforeQuantity = ingredient.quantity;
    const before = formatMeasurement(beforeQuantity, ingredient.unit);

    if (ingredient.id === anchorIngredientId) {
      const after = formatMeasurement(targetQuantity, targetUnit);
      changes.push({
        ingredientId: ingredient.id,
        kind: 'scaled',
        before,
        after,
        message: `${ingredient.name} adjusted to ${after}`,
      });
      return { ...ingredient, quantity: targetQuantity, unit: targetUnit, displayQuantity: undefined };
    }

    if (ingredient.scalingBehavior === 'fixed') return ingredient;

    if (ingredient.scalingBehavior === 'nonlinear') {
      warnings.push(`${ingredient.name} needs a quick taste or texture check before increasing.`);
      return ingredient;
    }

    const appliedFactor =
      ingredient.scalingBehavior === 'limited' ? limitedScaleFactor(scaleFactor) : scaleFactor;
    const quantity = beforeQuantity * appliedFactor;
    const after = formatMeasurement(quantity, ingredient.unit);
    changes.push({
      ingredientId: ingredient.id,
      kind: ingredient.scalingBehavior === 'limited' ? 'limited' : 'scaled',
      before,
      after,
      message:
        ingredient.scalingBehavior === 'limited'
          ? `${ingredient.name} adjusted conservatively to ${after}`
          : `${ingredient.name} scaled to ${after}`,
    });
    return { ...ingredient, quantity, displayQuantity: undefined };
  });

  if (adaptedRecipe.servings) adaptedRecipe.servings *= scaleFactor;
  // Nutrition values in the repository are per serving. Because servings move with the
  // anchor amount, those values remain stable instead of being multiplied as recipe totals.

  adaptedRecipe.updatedAt = new Date().toISOString();

  return {
    id: makeAdaptationId(),
    sourceRecipeId: recipe.id,
    adaptedRecipe,
    scaleFactor,
    changes,
    warnings,
    createdAt: new Date().toISOString(),
  };
};

export const scaleRecipeByServings = (
  recipe: Recipe,
  desiredServings: number,
): RecipeAdaptation => {
  if (!recipe.servings) throw new Error('This recipe does not specify servings.');
  if (!Number.isFinite(desiredServings) || desiredServings <= 0) {
    throw new Error('Servings must be greater than zero.');
  }

  const anchor = recipe.ingredients.find(
    (ingredient) =>
      ingredient.quantity !== undefined &&
      ingredient.unit !== undefined &&
      ingredient.scalingBehavior !== 'fixed',
  );
  if (!anchor || anchor.quantity === undefined || !anchor.unit) {
    throw new Error('No scalable ingredient is available.');
  }

  const scaleFactor = desiredServings / recipe.servings;
  const adaptation = adaptRecipeByIngredient({
    recipe,
    anchorIngredientId: anchor.id,
    targetQuantity: anchor.quantity * scaleFactor,
    targetUnit: anchor.unit,
  });
  adaptation.adaptedRecipe.servings = desiredServings;
  adaptation.changes.push({
    kind: 'servings',
    before: `${recipe.servings}`,
    after: `${desiredServings}`,
    message: `Servings adjusted to ${desiredServings}`,
  });
  return adaptation;
};

export const createVersionState = (recipe: Recipe): RecipeVersionState => ({
  originalRecipe: cloneRecipe(recipe),
  workingRecipe: cloneRecipe(recipe),
  version: 'original',
  history: [],
});

export const applyAdaptationToVersion = (
  state: RecipeVersionState,
  adaptation: RecipeAdaptation,
): RecipeVersionState => ({
  ...state,
  workingRecipe: cloneRecipe(adaptation.adaptedRecipe),
  version: 'adapted',
  history: [...state.history, adaptation],
});

export const restoreOriginalRecipe = (state: RecipeVersionState): RecipeVersionState => ({
  ...state,
  workingRecipe: cloneRecipe(state.originalRecipe),
  version: 'original',
  history: [],
});
