import { describe, expect, it } from 'vitest';
import { formatIngredientAmount, formatMeasurement, formatQuantity } from './formatMeasurement';

describe('kitchen-friendly measurement formatting', () => {
  it('uses practical fractions', () => {
    expect(formatQuantity(1.48, 'tbsp')).toBe('1½');
    expect(formatQuantity(0.33, 'cup')).toBe('⅓');
    expect(formatQuantity(0.66, 'cup')).toBe('⅔');
    expect(formatQuantity(0.76, 'tsp')).toBe('¾');
  });

  it('uses ranges for high-count ingredients', () => {
    expect(formatMeasurement(8.4, 'clove')).toBe('8–9 cloves');
  });

  it('formats container quantities usefully', () => {
    expect(formatMeasurement(1.7, 'can')).toBe('1¾ cans');
  });

  it('uses singular labels', () => {
    expect(formatMeasurement(1, 'clove')).toBe('1 clove');
    expect(formatMeasurement(1, 'can')).toBe('1 can');
  });

  it('honors the local measurement preference without mutating stored units', () => {
    const ingredient = {
      id: 'shrimp',
      name: 'shrimp',
      quantity: 16,
      unit: 'oz' as const,
      scalingBehavior: 'linear' as const,
    };
    expect(formatIngredientAmount(ingredient, 'metric')).toBe('454 g');
    expect(ingredient).toMatchObject({ quantity: 16, unit: 'oz' });
  });
});
