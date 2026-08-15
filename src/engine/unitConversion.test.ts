import { describe, expect, it } from 'vitest';
import {
  canConvertUnits,
  compatibleUnitsFor,
  convertQuantity,
  convertToUnitSystem,
  UnitConversionError,
} from './unitConversion';

describe('unit conversion', () => {
  it('converts US mass units', () => {
    expect(convertQuantity(1, 'lb', 'oz')).toBe(16);
    expect(convertQuantity(16, 'oz', 'lb')).toBe(1);
  });

  it('converts US volume units', () => {
    expect(convertQuantity(1, 'cup', 'tbsp')).toBeCloseTo(16, 10);
    expect(convertQuantity(3, 'tsp', 'tbsp')).toBeCloseTo(1, 10);
    expect(convertQuantity(1, 'fl-oz', 'tbsp')).toBeCloseTo(2, 10);
  });

  it('converts metric mass and volume units', () => {
    expect(convertQuantity(1, 'kg', 'g')).toBe(1000);
    expect(convertQuantity(750, 'ml', 'L')).toBe(0.75);
  });

  it('supports dimensionally valid US to metric conversions', () => {
    expect(convertQuantity(1, 'oz', 'g')).toBeCloseTo(28.349523125, 10);
    expect(convertQuantity(1, 'cup', 'ml')).toBeCloseTo(236.5882365, 8);
  });

  it('rejects volume to weight without density data', () => {
    expect(canConvertUnits('cup', 'g')).toBe(false);
    expect(() => convertQuantity(1, 'cup', 'g')).toThrow(UnitConversionError);
    expect(() => convertQuantity(1, 'cup', 'g')).toThrow(/density data/);
  });

  it('rejects invalid quantities', () => {
    expect(() => convertQuantity(-1, 'oz', 'g')).toThrow(/non-negative/);
  });

  it('does not treat unrelated count units as interchangeable', () => {
    expect(canConvertUnits('clove', 'can')).toBe(false);
    expect(canConvertUnits('piece', 'pinch')).toBe(false);
    expect(compatibleUnitsFor('clove')).toEqual(['clove']);
    expect(() => convertQuantity(2, 'clove', 'can')).toThrow(UnitConversionError);
  });

  it('chooses practical units for the preferred measurement system', () => {
    expect(convertToUnitSystem(16, 'oz', 'metric')).toEqual({
      quantity: 453.59237,
      unit: 'g',
    });
    const us = convertToUnitSystem(1000, 'g', 'us');
    expect(us.unit).toBe('lb');
    expect(us.quantity).toBeCloseTo(2.2046226218, 8);
  });
});
