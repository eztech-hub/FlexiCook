import {
  cloneRecipe,
  type Recipe,
  type RecipeAdaptation,
  type RecipeChange,
  type SubstitutionOption,
} from '@/domain/recipe';
import { formatIngredientAmount, formatMeasurement } from './formatMeasurement';

const substitutionCatalog: Record<string, SubstitutionOption[]> = {
  'rice vinegar': [
    {
      ingredientName: 'apple cider vinegar',
      quantityMultiplier: 1,
      compatibility: 'excellent',
      flavorImpact: 'Slightly fruitier and sharper.',
    },
    {
      ingredientName: 'white wine vinegar',
      quantityMultiplier: 1,
      compatibility: 'good',
      flavorImpact: 'Clean and a touch sharper; add a small pinch of sugar if needed.',
    },
    {
      ingredientName: 'lime juice',
      quantityMultiplier: 1.25,
      compatibility: 'acceptable',
      flavorImpact: 'Brighter and more citrus-forward.',
    },
  ],
  gochujang: [
    {
      ingredientName: 'miso and mild chili sauce',
      quantityMultiplier: 1,
      compatibility: 'good',
      flavorImpact: 'Less fermented heat with a similar savory body.',
    },
    {
      ingredientName: 'tomato paste and sriracha',
      quantityMultiplier: 0.75,
      compatibility: 'acceptable',
      flavorImpact: 'Sweeter, brighter, and less deeply fermented.',
    },
  ],
  'coconut milk': [
    {
      ingredientName: 'cashew cream',
      quantityMultiplier: 0.9,
      compatibility: 'good',
      flavorImpact: 'Creamy and neutral with less coconut aroma.',
    },
    {
      ingredientName: 'half-and-half',
      quantityMultiplier: 0.85,
      compatibility: 'acceptable',
      flavorImpact: 'Richer dairy flavor; keep the heat gentle to avoid splitting.',
    },
  ],
  'olive oil': [
    {
      ingredientName: 'avocado oil',
      quantityMultiplier: 1,
      compatibility: 'excellent',
      flavorImpact: 'Neutral flavor with similar cooking performance.',
    },
    {
      ingredientName: 'neutral cooking oil',
      quantityMultiplier: 1,
      compatibility: 'good',
      flavorImpact: 'Slightly less fruity.',
    },
  ],
  garlic: [
    {
      ingredientName: 'garlic powder',
      quantityMultiplier: 0.25,
      unit: 'tsp',
      compatibility: 'good',
      flavorImpact: 'More even and mellow; add it with the dry spices.',
    },
  ],
  shrimp: [
    { ingredientName: 'scallops', quantityMultiplier: 1, compatibility: 'excellent', flavorImpact: 'Slightly sweeter and more delicate; avoid overcooking.' },
    { ingredientName: 'firm white fish', quantityMultiplier: 1, compatibility: 'good', flavorImpact: 'Milder and flakier; cut into large pieces.' },
    { ingredientName: 'extra-firm tofu', quantityMultiplier: 1, compatibility: 'acceptable', flavorImpact: 'Milder and less briny; brown it well for texture.' },
  ],
  paprika: [
    { ingredientName: 'mild chili powder', quantityMultiplier: 0.75, compatibility: 'good', flavorImpact: 'Earthier with a little more heat.' },
    { ingredientName: 'smoked paprika', quantityMultiplier: 0.75, compatibility: 'good', flavorImpact: 'Adds a noticeable smoky flavor.' },
  ],
  salt: [
    { ingredientName: 'kosher salt', quantityMultiplier: 1.25, compatibility: 'excellent', flavorImpact: 'Same seasoning effect with larger crystals; taste before adding more.' },
    { ingredientName: 'fine sea salt', quantityMultiplier: 0.9, compatibility: 'excellent', flavorImpact: 'Nearly identical; add gradually.' },
  ],
  'chicken thighs': [
    { ingredientName: 'boneless chicken breasts', quantityMultiplier: 1, compatibility: 'good', flavorImpact: 'Leaner and quicker to dry out; stop cooking as soon as the center is done.' },
    { ingredientName: 'turkey cutlets', quantityMultiplier: 1, compatibility: 'good', flavorImpact: 'Lean and mild with similar pan-cooking behavior.' },
  ],
  'green beans': [
    { ingredientName: 'broccoli florets', quantityMultiplier: 1, compatibility: 'excellent', flavorImpact: 'Softer with a more pronounced brassica flavor.' },
    { ingredientName: 'asparagus', quantityMultiplier: 1, compatibility: 'good', flavorImpact: 'More tender and grassy; cook briefly.' },
  ],
  'lemon juice': [
    { ingredientName: 'lime juice', quantityMultiplier: 1, compatibility: 'excellent', flavorImpact: 'Slightly more floral and sharp.' },
    { ingredientName: 'white wine vinegar', quantityMultiplier: 0.65, compatibility: 'good', flavorImpact: 'Sharper and less citrusy.' },
  ],
  'dried thyme': [
    { ingredientName: 'dried oregano', quantityMultiplier: 0.75, compatibility: 'good', flavorImpact: 'More assertive and peppery.' },
    { ingredientName: 'Italian seasoning', quantityMultiplier: 1, compatibility: 'good', flavorImpact: 'Broader herbal flavor.' },
  ],
  rigatoni: [
    { ingredientName: 'penne', quantityMultiplier: 1, compatibility: 'excellent', flavorImpact: 'Very similar sauce-holding shape.' },
    { ingredientName: 'ziti', quantityMultiplier: 1, compatibility: 'excellent', flavorImpact: 'Nearly identical texture and cooking behavior.' },
  ],
  'crushed tomatoes': [
    { ingredientName: 'diced tomatoes, blended', quantityMultiplier: 1, compatibility: 'excellent', flavorImpact: 'A little more textured unless blended smooth.' },
    { ingredientName: 'tomato passata', quantityMultiplier: 1, compatibility: 'excellent', flavorImpact: 'Smoother and slightly less chunky.' },
  ],
  'heavy cream': [
    { ingredientName: 'half-and-half', quantityMultiplier: 1, compatibility: 'good', flavorImpact: 'Lighter; simmer gently to avoid splitting.' },
    { ingredientName: 'cashew cream', quantityMultiplier: 0.9, compatibility: 'good', flavorImpact: 'Dairy-free, creamy, and mildly nutty.' },
  ],
  'red pepper flakes': [
    { ingredientName: 'cayenne pepper', quantityMultiplier: 0.35, compatibility: 'good', flavorImpact: 'Hotter and more evenly distributed.' },
    { ingredientName: 'mild chili powder', quantityMultiplier: 1.5, compatibility: 'acceptable', flavorImpact: 'Less heat with an earthier flavor.' },
  ],
  parmesan: [
    { ingredientName: 'pecorino romano', quantityMultiplier: 0.8, compatibility: 'excellent', flavorImpact: 'Saltier and sharper.' },
    { ingredientName: 'nutritional yeast', quantityMultiplier: 0.65, compatibility: 'acceptable', flavorImpact: 'Dairy-free and savory, but less creamy.' },
  ],
  'extra-firm tofu': [
    { ingredientName: 'tempeh', quantityMultiplier: 1, compatibility: 'good', flavorImpact: 'Firmer, nuttier, and more textured.' },
    { ingredientName: 'chickpeas', quantityMultiplier: 1, compatibility: 'acceptable', flavorImpact: 'Softer and less cohesive; dry well before browning.' },
  ],
  'cooked rice': [
    { ingredientName: 'cooked quinoa', quantityMultiplier: 1, compatibility: 'excellent', flavorImpact: 'Nuttier with a lighter texture.' },
    { ingredientName: 'cooked farro', quantityMultiplier: 1, compatibility: 'good', flavorImpact: 'Chewier and more substantial.' },
  ],
  'shelled edamame': [
    { ingredientName: 'green peas', quantityMultiplier: 1, compatibility: 'good', flavorImpact: 'Sweeter and softer with less protein.' },
    { ingredientName: 'chickpeas', quantityMultiplier: 1, compatibility: 'good', flavorImpact: 'Creamier and more earthy.' },
  ],
  cucumber: [
    { ingredientName: 'shredded cabbage', quantityMultiplier: 1, compatibility: 'good', flavorImpact: 'Crunchier and less juicy.' },
    { ingredientName: 'radishes', quantityMultiplier: 0.75, compatibility: 'good', flavorImpact: 'Peppery and crisp.' },
  ],
  carrot: [
    { ingredientName: 'bell pepper', quantityMultiplier: 1, compatibility: 'good', flavorImpact: 'Sweeter, juicier, and less earthy.' },
    { ingredientName: 'shredded cabbage', quantityMultiplier: 1, compatibility: 'good', flavorImpact: 'Milder and crunchier.' },
  ],
  'avocado oil': [
    { ingredientName: 'olive oil', quantityMultiplier: 1, compatibility: 'excellent', flavorImpact: 'Slightly fruitier with similar cooking performance.' },
    { ingredientName: 'neutral cooking oil', quantityMultiplier: 1, compatibility: 'excellent', flavorImpact: 'Very mild flavor.' },
  ],
  'lime juice': [
    { ingredientName: 'lemon juice', quantityMultiplier: 1, compatibility: 'excellent', flavorImpact: 'Brighter and slightly less floral.' },
    { ingredientName: 'rice vinegar', quantityMultiplier: 0.75, compatibility: 'good', flavorImpact: 'Less citrusy and a little sharper.' },
  ],
  'sesame oil': [
    { ingredientName: 'toasted sesame seeds and neutral oil', quantityMultiplier: 1, compatibility: 'good', flavorImpact: 'Similar nuttiness with a lighter aroma.' },
    { ingredientName: 'peanut oil', quantityMultiplier: 1, compatibility: 'acceptable', flavorImpact: 'Nutty but missing toasted sesame flavor.' },
  ],
};

export const getSubstitutionOptions = (
  recipe: Recipe,
  ingredientId: string,
): SubstitutionOption[] => {
  const ingredient = recipe.ingredients.find((candidate) => candidate.id === ingredientId);
  if (!ingredient) return [];
  return ingredient.substitutionOptions ?? substitutionCatalog[ingredient.name.toLowerCase()] ?? [];
};

export const applySubstitution = (
  recipe: Recipe,
  ingredientId: string,
  option: SubstitutionOption,
): RecipeAdaptation => {
  const original = recipe.ingredients.find((ingredient) => ingredient.id === ingredientId);
  if (!original) throw new Error('The ingredient to replace was not found.');

  const adaptedRecipe = cloneRecipe(recipe);
  const replacement = adaptedRecipe.ingredients.find(
    (ingredient) => ingredient.id === ingredientId,
  );
  if (!replacement) throw new Error('The ingredient to replace was not found.');

  const before = `${formatIngredientAmount(original)} ${original.name}`;
  replacement.name = option.ingredientName;
  if (replacement.quantity !== undefined) {
    replacement.quantity *= option.quantityMultiplier ?? 1;
  }
  if (option.unit) replacement.unit = option.unit;
  replacement.substitutionOptions = undefined;
  adaptedRecipe.updatedAt = new Date().toISOString();

  const afterAmount =
    replacement.quantity === undefined
      ? 'as needed'
      : formatMeasurement(replacement.quantity, replacement.unit);
  const changes: RecipeChange[] = [
    {
      ingredientId,
      kind: 'substituted',
      before,
      after: `${afterAmount} ${replacement.name}`,
      message: `Replaced ${original.name} with ${replacement.name}`,
    },
  ];

  return {
    id: `sub-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    sourceRecipeId: recipe.id,
    adaptedRecipe,
    scaleFactor: 1,
    changes,
    warnings: option.flavorImpact ? [option.flavorImpact] : [],
    createdAt: new Date().toISOString(),
  };
};
