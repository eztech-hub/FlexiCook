import {
  ingredientSchema,
  recipeSchema,
  type Ingredient,
  type Recipe,
  type ScalingBehavior,
  type Unit,
} from '@/domain/recipe';

export type NormalizationResult =
  | { success: true; recipe: Recipe; warnings: string[] }
  | { success: false; errors: string[] };

const aliases: Record<string, Unit> = {
  teaspoon: 'tsp',
  teaspoons: 'tsp',
  tsp: 'tsp',
  tablespoon: 'tbsp',
  tablespoons: 'tbsp',
  tbsp: 'tbsp',
  cup: 'cup',
  cups: 'cup',
  ounce: 'oz',
  ounces: 'oz',
  oz: 'oz',
  pound: 'lb',
  pounds: 'lb',
  lb: 'lb',
  lbs: 'lb',
  gram: 'g',
  grams: 'g',
  g: 'g',
  kilogram: 'kg',
  kilograms: 'kg',
  kg: 'kg',
  milliliter: 'ml',
  milliliters: 'ml',
  ml: 'ml',
  liter: 'L',
  liters: 'L',
  l: 'L',
  clove: 'clove',
  cloves: 'clove',
  can: 'can',
  cans: 'can',
};

const fractionValues: Record<string, number> = {
  '1/8': 1 / 8,
  '1/4': 1 / 4,
  '1/3': 1 / 3,
  '1/2': 1 / 2,
  '2/3': 2 / 3,
  '3/4': 3 / 4,
  '⅛': 1 / 8,
  '¼': 1 / 4,
  '⅓': 1 / 3,
  '½': 1 / 2,
  '⅔': 2 / 3,
  '¾': 3 / 4,
};

const parseQuantity = (whole?: string, fraction?: string): number | undefined => {
  if (!whole && !fraction) return undefined;
  const wholeValue = whole ? Number(whole) : 0;
  const fractionValue = fraction ? fractionValues[fraction] ?? 0 : 0;
  const result = wholeValue + fractionValue;
  return Number.isFinite(result) ? result : undefined;
};

const escapeRegExp = (value: string): string =>
  value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const instructionAmountPrefix =
  String.raw`(?:(?:\d+(?:\.\d+)?(?:\s+\d+\/\d+)?|\d+\/\d+|⅛|¼|⅓|½|⅔|¾)\s*)?(?:(?:teaspoons?|tsp|tablespoons?|tbsp|cups?|fl\s*oz|ounces?|oz|pounds?|lbs?|lb|grams?|g|kilograms?|kg|milliliters?|ml|liters?|l|cloves?|cans?|pieces?|pinches?)\s+)?`;

export const inferTechnique = (text: string): string | undefined => {
  const normalized = text.toLowerCase();
  if (normalized.includes('deglaze') || normalized.includes('scrape up the browned')) return 'deglaze';
  if (normalized.includes('reduce') || (normalized.includes('simmer') && normalized.includes('thick'))) return 'reduce';
  if (normalized.includes('sear') || normalized.includes('brown on both sides')) return 'sear';
  if (normalized.includes('fold in')) return 'fold';
  return undefined;
};

const beginnerExplanationFor = (text: string, technique?: string): string | undefined => {
  if (!technique) return undefined;
  const guidance: Record<string, string> = {
    deglaze: 'Use a wooden spoon to scrape the browned bits from the bottom as the liquid goes in; those bits add flavor.',
    reduce: 'Keep the pan uncovered so moisture can escape. It is ready when the liquid visibly thickens and lightly coats a spoon.',
    sear: 'Let the food sit without moving it too soon so the surface can turn golden instead of steaming.',
    fold: 'Use a spatula to lift the mixture from the bottom and turn it over gently so you do not knock out the air.',
  };
  return `${text} ${guidance[technique]}`;
};

export const linkInstructionIngredients = (
  text: string,
  ingredients: Ingredient[],
): { text: string; ingredientRefs: string[]; technique?: string; beginnerExplanation?: string } => {
  let linkedText = text;
  const ingredientRefs: string[] = [];
  const sortedIngredients = [...ingredients].sort((a, b) => b.name.length - a.name.length);

  for (const ingredient of sortedIngredients) {
    const pattern = new RegExp(
      `${instructionAmountPrefix}${escapeRegExp(ingredient.name)}(?=\\b|$)`,
      'gi',
    );
    if (!pattern.test(linkedText)) continue;
    pattern.lastIndex = 0;
    linkedText = linkedText.replace(pattern, `{{${ingredient.id}}}`);
    ingredientRefs.push(ingredient.id);
  }

  const technique = inferTechnique(linkedText);
  return {
    text: linkedText,
    ingredientRefs,
    technique,
    beginnerExplanation: beginnerExplanationFor(linkedText, technique),
  };
};

export const inferScalingBehavior = (name: string): ScalingBehavior => {
  const normalized = name.toLowerCase();
  if (['bay lea', 'cooking spray', 'for greasing', 'garnish'].some((term) => normalized.includes(term))) {
    return 'fixed';
  }
  if (
    ['salt', 'hot sauce', 'chili', 'vanilla', 'baking soda', 'paprika', 'oil'].some((term) =>
      normalized.includes(term),
    )
  ) {
    return 'limited';
  }
  if (['egg', 'gelatin', 'pectin'].some((term) => normalized.includes(term))) return 'nonlinear';
  return 'linear';
};

export const parseIngredientLine = (line: string, index: number): Ingredient => {
  const cleaned = line.replace(/^[-•*]\s*/, '').trim();
  const match = cleaned.match(
    /^(?:(\d+(?:\.\d+)?)\s*)?(?:(1\/8|1\/4|1\/3|1\/2|2\/3|3\/4|⅛|¼|⅓|½|⅔|¾)\s*)?(teaspoons?|tsp|tablespoons?|tbsp|cups?|fl\s*oz|ounces?|oz|pounds?|lbs?|lb|grams?|g|kilograms?|kg|milliliters?|ml|liters?|l|cloves?|cans?)?\s*(.+)$/i,
  );

  if (!match) {
    return ingredientSchema.parse({
      id: `ingredient-${index + 1}`,
      name: cleaned,
      scalingBehavior: inferScalingBehavior(cleaned),
    });
  }

  const [, whole, fraction, rawUnit, rawName] = match;
  const normalizedUnit = rawUnit?.toLowerCase().replace(/\s+/g, '-');
  const unit = normalizedUnit === 'fl-oz' ? 'fl-oz' : aliases[normalizedUnit ?? ''];
  const [namePart, preparation] = rawName.split(',').map((part) => part.trim());
  return ingredientSchema.parse({
    id: `ingredient-${index + 1}`,
    name: namePart,
    quantity: parseQuantity(whole, fraction),
    unit,
    preparation,
    scalingBehavior: inferScalingBehavior(namePart),
    isPrimaryIngredient: index === 0,
  });
};

export const parseRecipeText = (text: string, title = 'Imported recipe'): NormalizationResult => {
  const lines = text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
  if (lines.length < 3) {
    return { success: false, errors: ['Add a title, ingredients, and at least one instruction.'] };
  }

  const ingredientHeader = lines.findIndex((line) => /^ingredients?:?$/i.test(line));
  const instructionHeader = lines.findIndex((line) => /^(instructions?|directions?|method):?$/i.test(line));
  if (ingredientHeader < 0 || instructionHeader < 0 || instructionHeader <= ingredientHeader + 1) {
    return {
      success: false,
      errors: ['Use “Ingredients” and “Instructions” headings so FlexiCook can structure the recipe.'],
    };
  }

  const inferredTitle = ingredientHeader > 0 ? lines[0] : title;
  const ingredientLines = lines.slice(ingredientHeader + 1, instructionHeader);
  const instructionLines = lines.slice(instructionHeader + 1);
  const warnings: string[] = [];
  const ingredients = ingredientLines.map(parseIngredientLine);
  if (ingredients.some((ingredient) => ingredient.quantity === undefined)) {
    warnings.push('Some ingredient quantities are missing. Review them before saving.');
  }

  const now = new Date().toISOString();
  const parsed = recipeSchema.safeParse({
    id: `import-${Date.now()}`,
    title: inferredTitle,
    source: { type: 'manual' },
    servings: 4,
    ingredients,
    instructions: instructionLines.map((line, index) => ({
      id: `step-${index + 1}`,
      order: index + 1,
      ...linkInstructionIngredients(line.replace(/^\d+[.)]\s*/, ''), ingredients),
    })),
    difficulty: 'beginner',
    createdAt: now,
    updatedAt: now,
  });

  if (!parsed.success) {
    return {
      success: false,
      errors: parsed.error.issues.map((issue) => `${issue.path.join('.')}: ${issue.message}`),
    };
  }
  return { success: true, recipe: parsed.data, warnings };
};

export const normalizeRecipe = (input: unknown): NormalizationResult => {
  const parsed = recipeSchema.safeParse(input);
  return parsed.success
    ? { success: true, recipe: parsed.data, warnings: [] }
    : {
        success: false,
        errors: parsed.error.issues.map((issue) => `${issue.path.join('.')}: ${issue.message}`),
      };
};
