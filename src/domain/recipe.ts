import { z } from 'zod';

export const unitSchema = z.enum([
  'tsp',
  'tbsp',
  'cup',
  'fl-oz',
  'ml',
  'L',
  'oz',
  'lb',
  'g',
  'kg',
  'clove',
  'can',
  'piece',
  'pinch',
]);

export type Unit = z.infer<typeof unitSchema>;
export const unitSystemSchema = z.enum(['us', 'metric']);
export const skillLevelSchema = z.enum(['beginner', 'comfortable', 'experienced']);
export const scalingBehaviorSchema = z.enum(['linear', 'limited', 'nonlinear', 'fixed']);

export type UnitSystem = z.infer<typeof unitSystemSchema>;
export type SkillLevel = z.infer<typeof skillLevelSchema>;
export type ScalingBehavior = z.infer<typeof scalingBehaviorSchema>;

export const recipeAdjustmentSchema = z.object({
  type: z.enum(['ingredient', 'instruction', 'equipment', 'spice']),
  description: z.string(),
});

export type RecipeAdjustment = z.infer<typeof recipeAdjustmentSchema>;

export const substitutionOptionSchema = z.object({
  ingredientName: z.string().min(1),
  quantityMultiplier: z.number().positive().optional(),
  unit: unitSchema.optional(),
  compatibility: z.enum(['excellent', 'good', 'acceptable']),
  flavorImpact: z.string().optional(),
  additionalAdjustments: z.array(recipeAdjustmentSchema).optional(),
});

export type SubstitutionOption = z.infer<typeof substitutionOptionSchema>;

export const ingredientSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  quantity: z.number().nonnegative().optional(),
  unit: unitSchema.optional(),
  displayQuantity: z.string().optional(),
  preparation: z.string().optional(),
  optional: z.boolean().optional(),
  category: z.string().optional(),
  isPrimaryIngredient: z.boolean().optional(),
  scalingBehavior: scalingBehaviorSchema.default('linear'),
  substitutionOptions: z.array(substitutionOptionSchema).optional(),
});

export type Ingredient = z.infer<typeof ingredientSchema>;

export const instructionStepSchema = z.object({
  id: z.string().min(1),
  order: z.number().int().positive(),
  text: z.string().min(1),
  ingredientRefs: z.array(z.string()).optional(),
  durationSeconds: z.number().int().positive().optional(),
  technique: z.string().optional(),
  beginnerExplanation: z.string().optional(),
});

export type InstructionStep = z.infer<typeof instructionStepSchema>;

export const nutritionSchema = z.object({
  calories: z.number().nonnegative().optional(),
  proteinGrams: z.number().nonnegative().optional(),
  carbohydratesGrams: z.number().nonnegative().optional(),
  fatGrams: z.number().nonnegative().optional(),
});

export type Nutrition = z.infer<typeof nutritionSchema>;

export const recipeSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  description: z.string().optional(),
  imageUrl: z.string().optional(),
  source: z
    .object({
      type: z.enum(['instagram', 'tiktok', 'youtube', 'web', 'manual', 'repository']),
      url: z.string().optional(),
      creator: z.string().optional(),
    })
    .optional(),
  servings: z.number().positive().optional(),
  ingredients: z.array(ingredientSchema).min(1),
  instructions: z.array(instructionStepSchema).min(1),
  prepTimeMinutes: z.number().int().nonnegative().optional(),
  cookTimeMinutes: z.number().int().nonnegative().optional(),
  cuisine: z.array(z.string()).optional(),
  tags: z.array(z.string()).optional(),
  difficulty: z.enum(['beginner', 'intermediate', 'advanced']).optional(),
  nutrition: nutritionSchema.optional(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export type Recipe = z.infer<typeof recipeSchema>;

export const recipeConstraintsSchema = z.object({
  ingredientAmounts: z
    .array(
      z.object({
        ingredientId: z.string().min(1),
        quantity: z.number().positive(),
        unit: unitSchema,
      }),
    )
    .optional(),
  unavailableIngredients: z.array(z.string().min(1)).optional(),
  dietaryRestrictions: z.array(z.string().min(1)).optional(),
  spicePreference: z.enum(['mild', 'original', 'spicy']).optional(),
  skillLevel: skillLevelSchema.optional(),
  equipment: z.array(z.string().min(1)).optional(),
  desiredServings: z.number().positive().optional(),
});

export type RecipeConstraints = z.infer<typeof recipeConstraintsSchema>;

export const recipeChangeSchema = z.object({
  ingredientId: z.string().optional(),
  kind: z.enum(['scaled', 'limited', 'substituted', 'spice', 'equipment', 'servings']),
  before: z.string(),
  after: z.string(),
  message: z.string(),
});

export type RecipeChange = z.infer<typeof recipeChangeSchema>;

export const recipeAdaptationSchema = z.object({
  id: z.string().min(1),
  sourceRecipeId: z.string().min(1),
  adaptedRecipe: recipeSchema,
  scaleFactor: z.number().positive(),
  changes: z.array(recipeChangeSchema),
  warnings: z.array(z.string()),
  constraints: recipeConstraintsSchema.optional(),
  createdAt: z.string(),
});

export type RecipeAdaptation = z.infer<typeof recipeAdaptationSchema>;

export const recipeVersionStateSchema = z.object({
  originalRecipe: recipeSchema,
  workingRecipe: recipeSchema,
  version: z.enum(['original', 'adapted', 'user-edited']),
  history: z.array(recipeAdaptationSchema),
});

export type RecipeVersionState = z.infer<typeof recipeVersionStateSchema>;

export const cloneRecipe = (recipe: Recipe): Recipe =>
  JSON.parse(JSON.stringify(recipe)) as Recipe;

export const getTotalTime = (recipe: Recipe): number =>
  (recipe.prepTimeMinutes ?? 0) + (recipe.cookTimeMinutes ?? 0);

export const getPrimaryIngredient = (recipe: Recipe): Ingredient | undefined =>
  recipe.ingredients.find((ingredient) => ingredient.isPrimaryIngredient) ??
  recipe.ingredients.find((ingredient) => ingredient.quantity !== undefined);
