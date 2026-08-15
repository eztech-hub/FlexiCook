import type { Unit, UnitSystem } from '@/domain/recipe';

type Dimension = 'mass' | 'volume' | 'count';

const unitDefinitions: Record<Unit, { dimension: Dimension; toBase: number; label: string }> = {
  tsp: { dimension: 'volume', toBase: 4.92892159375, label: 'tsp' },
  tbsp: { dimension: 'volume', toBase: 14.78676478125, label: 'tbsp' },
  cup: { dimension: 'volume', toBase: 236.5882365, label: 'cup' },
  'fl-oz': { dimension: 'volume', toBase: 29.5735295625, label: 'fl oz' },
  ml: { dimension: 'volume', toBase: 1, label: 'ml' },
  L: { dimension: 'volume', toBase: 1000, label: 'L' },
  oz: { dimension: 'mass', toBase: 28.349523125, label: 'oz' },
  lb: { dimension: 'mass', toBase: 453.59237, label: 'lb' },
  g: { dimension: 'mass', toBase: 1, label: 'g' },
  kg: { dimension: 'mass', toBase: 1000, label: 'kg' },
  clove: { dimension: 'count', toBase: 1, label: 'cloves' },
  can: { dimension: 'count', toBase: 1, label: 'cans' },
  piece: { dimension: 'count', toBase: 1, label: 'pieces' },
  pinch: { dimension: 'count', toBase: 1, label: 'pinches' },
};

export class UnitConversionError extends Error {
  constructor(
    message: string,
    readonly fromUnit: Unit,
    readonly toUnit: Unit,
  ) {
    super(message);
    this.name = 'UnitConversionError';
  }
}

export const getUnitDimension = (unit: Unit): Dimension => unitDefinitions[unit].dimension;

export const getUnitLabel = (unit: Unit, quantity?: number): string => {
  if (quantity === 1 && unit === 'clove') return 'clove';
  if (quantity === 1 && unit === 'can') return 'can';
  if (quantity === 1 && unit === 'piece') return 'piece';
  if (quantity === 1 && unit === 'pinch') return 'pinch';
  return unitDefinitions[unit].label;
};

export const canConvertUnits = (fromUnit: Unit, toUnit: Unit): boolean =>
  unitDefinitions[fromUnit].dimension === unitDefinitions[toUnit].dimension &&
  (unitDefinitions[fromUnit].dimension !== 'count' || fromUnit === toUnit);

export const convertQuantity = (quantity: number, fromUnit: Unit, toUnit: Unit): number => {
  if (!Number.isFinite(quantity) || quantity < 0) {
    throw new UnitConversionError('Quantity must be a finite, non-negative number.', fromUnit, toUnit);
  }

  if (!canConvertUnits(fromUnit, toUnit)) {
    throw new UnitConversionError(
      `Cannot convert ${getUnitLabel(fromUnit)} to ${getUnitLabel(toUnit)} without ingredient-specific density data.`,
      fromUnit,
      toUnit,
    );
  }

  return (quantity * unitDefinitions[fromUnit].toBase) / unitDefinitions[toUnit].toBase;
};

export const compatibleUnitsFor = (unit: Unit): Unit[] => {
  const dimension = unitDefinitions[unit].dimension;
  if (dimension === 'count') return [unit];
  return (Object.keys(unitDefinitions) as Unit[]).filter(
    (candidate) => unitDefinitions[candidate].dimension === dimension,
  );
};

const usMassUnits = new Set<Unit>(['oz', 'lb']);
const usVolumeUnits = new Set<Unit>(['tsp', 'tbsp', 'cup', 'fl-oz']);
const metricMassUnits = new Set<Unit>(['g', 'kg']);
const metricVolumeUnits = new Set<Unit>(['ml', 'L']);

export const convertToUnitSystem = (
  quantity: number,
  unit: Unit,
  unitSystem: UnitSystem,
): { quantity: number; unit: Unit } => {
  const dimension = getUnitDimension(unit);
  if (dimension === 'count') return { quantity, unit };

  if (unitSystem === 'metric') {
    if (dimension === 'mass') {
      if (metricMassUnits.has(unit)) return { quantity, unit };
      const grams = convertQuantity(quantity, unit, 'g');
      return grams >= 1000
        ? { quantity: convertQuantity(quantity, unit, 'kg'), unit: 'kg' }
        : { quantity: grams, unit: 'g' };
    }
    if (metricVolumeUnits.has(unit)) return { quantity, unit };
    const milliliters = convertQuantity(quantity, unit, 'ml');
    return milliliters >= 1000
      ? { quantity: convertQuantity(quantity, unit, 'L'), unit: 'L' }
      : { quantity: milliliters, unit: 'ml' };
  }

  if (dimension === 'mass') {
    if (usMassUnits.has(unit)) return { quantity, unit };
    const ounces = convertQuantity(quantity, unit, 'oz');
    return ounces >= 16
      ? { quantity: convertQuantity(quantity, unit, 'lb'), unit: 'lb' }
      : { quantity: ounces, unit: 'oz' };
  }
  if (usVolumeUnits.has(unit)) return { quantity, unit };
  const cups = convertQuantity(quantity, unit, 'cup');
  if (cups >= 0.25) return { quantity: cups, unit: 'cup' };
  const tablespoons = convertQuantity(quantity, unit, 'tbsp');
  if (tablespoons >= 1) return { quantity: tablespoons, unit: 'tbsp' };
  return { quantity: convertQuantity(quantity, unit, 'tsp'), unit: 'tsp' };
};
