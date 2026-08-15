import type { InstructionStep, Recipe, SkillLevel, UnitSystem } from '@/domain/recipe';
import { formatIngredientAmount } from './formatMeasurement';

export const renderInstructionText = (
  recipe: Recipe,
  step: InstructionStep,
  skillLevel: SkillLevel = 'comfortable',
  unitSystem?: UnitSystem,
): string => {
  const baseText =
    skillLevel === 'beginner' && step.beginnerExplanation
      ? step.beginnerExplanation
      : step.text;

  return baseText.replace(/\{\{([^}]+)\}\}/g, (_token, ingredientId: string) => {
    const ingredient = recipe.ingredients.find((candidate) => candidate.id === ingredientId);
    if (!ingredient) return 'the ingredient';
    return `${formatIngredientAmount(ingredient, unitSystem)} ${ingredient.name}`;
  });
};
