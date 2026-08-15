import type { Ingredient, Unit, UnitSystem } from '@/domain/recipe';
import { convertToUnitSystem, getUnitLabel } from './unitConversion';

const fractions = [
  { value: 0, glyph: '' },
  { value: 1 / 8, glyph: '⅛' },
  { value: 1 / 4, glyph: '¼' },
  { value: 1 / 3, glyph: '⅓' },
  { value: 1 / 2, glyph: '½' },
  { value: 2 / 3, glyph: '⅔' },
  { value: 3 / 4, glyph: '¾' },
  { value: 7 / 8, glyph: '⅞' },
  { value: 1, glyph: '' },
] as const;

const nearestFraction = (decimal: number, unit?: Unit) => {
  const candidates = unit === 'can'
    ? fractions.filter((fraction) => fraction.value !== 1 / 3 && fraction.value !== 2 / 3)
    : fractions;
  return candidates.reduce((best, current) =>
    Math.abs(current.value - decimal) < Math.abs(best.value - decimal) ? current : best,
  );
};

export const formatQuantity = (quantity: number, unit?: Unit): string => {
  if (!Number.isFinite(quantity)) return '—';
  if (quantity === 0) return '0';

  if (unit && ['clove', 'piece'].includes(unit) && quantity >= 4 && quantity % 1 !== 0) {
    return `${Math.floor(quantity)}–${Math.ceil(quantity)}`;
  }

  if (quantity >= 100) return `${Math.round(quantity)}`;
  if (quantity >= 20 && !['oz', 'g', 'ml'].includes(unit ?? '')) {
    return `${Math.round(quantity * 2) / 2}`;
  }

  const whole = Math.floor(quantity);
  const match = nearestFraction(quantity - whole, unit);
  const adjustedWhole = match.value === 1 ? whole + 1 : whole;

  if (match.value === 0 || match.value === 1) return `${adjustedWhole}`;
  if (adjustedWhole === 0) return match.glyph;
  return `${adjustedWhole}${match.glyph}`;
};

export const formatMeasurement = (quantity: number, unit?: Unit): string => {
  const formatted = formatQuantity(quantity, unit);
  return unit ? `${formatted} ${getUnitLabel(unit, quantity)}` : formatted;
};

export const formatIngredientAmount = (
  ingredient: Ingredient,
  unitSystem?: UnitSystem,
): string => {
  if (ingredient.displayQuantity) return ingredient.displayQuantity;
  if (ingredient.quantity === undefined) return 'As needed';
  if (!ingredient.unit || !unitSystem) {
    return formatMeasurement(ingredient.quantity, ingredient.unit);
  }
  const converted = convertToUnitSystem(ingredient.quantity, ingredient.unit, unitSystem);
  return formatMeasurement(converted.quantity, converted.unit);
};
