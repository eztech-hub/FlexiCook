import {
  cloneRecipe,
  type Recipe,
  type RecipeAdaptation,
  type RecipeChange,
  type RecipeConstraints,
} from '@/domain/recipe';
import { adaptRecipeByIngredient, scaleRecipeByServings } from './adaptRecipe';
import { formatIngredientAmount } from './formatMeasurement';
import { applySubstitution, getSubstitutionOptions } from './substitutions';
import { convertQuantity } from './unitConversion';

const isSpicyIngredient = (name: string, category?: string): boolean => {
  const normalized = name.toLowerCase();
  return (
    category === 'hot-spice' ||
    ['gochujang', 'hot sauce', 'chili', 'cayenne', 'red pepper flakes'].some((term) =>
      normalized.includes(term),
    )
  );
};

export const adaptRecipeToConstraints = (
  sourceRecipe: Recipe,
  constraints: RecipeConstraints,
): RecipeAdaptation => {
  let recipe = cloneRecipe(sourceRecipe);
  const changes: RecipeChange[] = [];
  const warnings: string[] = [];
  let combinedScaleFactor = 1;
  const requestedAmounts = [...(constraints.ingredientAmounts ?? [])];
  const primaryId = recipe.ingredients.find((ingredient) => ingredient.isPrimaryIngredient)?.id;
  requestedAmounts.sort((left, right) =>
    left.ingredientId === primaryId ? -1 : right.ingredientId === primaryId ? 1 : 0,
  );
  const anchorAmount = requestedAmounts[0];

  if (anchorAmount) {
    const adaptation = adaptRecipeByIngredient({
      recipe,
      anchorIngredientId: anchorAmount.ingredientId,
      targetQuantity: anchorAmount.quantity,
      targetUnit: anchorAmount.unit,
    });
    recipe = adaptation.adaptedRecipe;
    changes.push(...adaptation.changes);
    warnings.push(...adaptation.warnings);
    combinedScaleFactor = adaptation.scaleFactor;
  } else if (constraints.desiredServings && constraints.desiredServings !== recipe.servings) {
    const adaptation = scaleRecipeByServings(recipe, constraints.desiredServings);
    recipe = adaptation.adaptedRecipe;
    changes.push(...adaptation.changes);
    warnings.push(...adaptation.warnings);
    combinedScaleFactor = adaptation.scaleFactor;
  }

  for (const amount of requestedAmounts.slice(1)) {
    const ingredient = recipe.ingredients.find((candidate) => candidate.id === amount.ingredientId);
    if (!ingredient || ingredient.quantity === undefined || !ingredient.unit) {
      warnings.push('An additional ingredient amount could not be applied safely.');
      continue;
    }
    const before = formatIngredientAmount(ingredient);
    convertQuantity(amount.quantity, amount.unit, ingredient.unit);
    ingredient.quantity = amount.quantity;
    ingredient.unit = amount.unit;
    ingredient.displayQuantity = undefined;
    const after = formatIngredientAmount(ingredient);
    changes.push({
      ingredientId: ingredient.id,
      kind: ingredient.scalingBehavior === 'limited' ? 'limited' : 'scaled',
      before,
      after,
      message: `${ingredient.name} limited to the ${after} available`,
    });
    warnings.push(
      `${ingredient.name} was held to the amount available without changing the primary ingredient target.`,
    );
  }

  if (constraints.desiredServings && constraints.desiredServings !== recipe.servings) {
    const before = `${Math.round((recipe.servings ?? 0) * 10) / 10}`;
    recipe.servings = constraints.desiredServings;
    changes.push({
      kind: 'servings',
      before,
      after: `${constraints.desiredServings}`,
      message: `Portioned for ${constraints.desiredServings} servings`,
    });
  }

  for (const ingredientId of constraints.unavailableIngredients ?? []) {
    const ingredient = recipe.ingredients.find((candidate) => candidate.id === ingredientId);
    if (!ingredient) continue;
    const bestOption = getSubstitutionOptions(recipe, ingredientId)[0];
    if (!bestOption) {
      warnings.push(`No confident automatic substitute was found for ${ingredient.name}.`);
      continue;
    }
    const adaptation = applySubstitution(recipe, ingredientId, bestOption);
    recipe = adaptation.adaptedRecipe;
    changes.push(...adaptation.changes);
    warnings.push(...adaptation.warnings);
  }

  if (constraints.spicePreference && constraints.spicePreference !== 'original') {
    const multiplier = constraints.spicePreference === 'mild' ? 0.55 : 1.25;
    recipe.ingredients = recipe.ingredients.map((ingredient) => {
      if (ingredient.quantity === undefined || !isSpicyIngredient(ingredient.name, ingredient.category)) {
        return ingredient;
      }
      const before = formatIngredientAmount(ingredient);
      const updated = { ...ingredient, quantity: ingredient.quantity * multiplier };
      changes.push({
        ingredientId: ingredient.id,
        kind: 'spice',
        before,
        after: formatIngredientAmount(updated),
        message:
          constraints.spicePreference === 'mild'
            ? `Reduced ${ingredient.name} for mild heat`
            : `Increased ${ingredient.name} for more heat`,
      });
      return updated;
    });
  }

  if (constraints.equipment) {
    const available = new Set(constraints.equipment.map((item) => item.toLowerCase()));
    const replacements = [
      { required: 'wok', replacement: 'large skillet', canReplace: available.has('stovetop') },
      { required: 'air fryer', replacement: available.has('oven') ? 'convection oven' : 'covered skillet', canReplace: available.has('oven') || available.has('stovetop') },
      { required: 'grill', replacement: available.has('oven') ? 'broiler' : 'grill pan', canReplace: available.has('oven') || available.has('stovetop') },
      { required: 'blender', replacement: 'potato masher and whisk', canReplace: !available.has('blender') },
    ];
    for (const rule of replacements) {
      if (available.has(rule.required) || !rule.canReplace) continue;
      let used = false;
      recipe.instructions = recipe.instructions.map((step) => {
        const matches = step.text.toLowerCase().includes(rule.required);
        if (!matches) return step;
        used = true;
        return {
          ...step,
          text: step.text.replace(new RegExp(rule.required, 'gi'), rule.replacement),
          beginnerExplanation: step.beginnerExplanation?.replace(
            new RegExp(rule.required, 'gi'),
            rule.replacement,
          ),
        };
      });
      if (used) {
        changes.push({
          kind: 'equipment',
          before: rule.required,
          after: rule.replacement,
          message: `Reworked the method for a ${rule.replacement}`,
        });
      }
    }
  }

  recipe.updatedAt = new Date().toISOString();

  return {
    id: `multi-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    sourceRecipeId: sourceRecipe.id,
    adaptedRecipe: recipe,
    scaleFactor: combinedScaleFactor,
    changes,
    warnings: [...new Set(warnings)],
    constraints,
    createdAt: new Date().toISOString(),
  };
};
