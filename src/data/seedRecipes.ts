import { cloneRecipe, type Recipe } from '@/domain/recipe';

const createdAt = '2026-08-01T12:00:00.000Z';

export const spicyCoconutShrimp: Recipe = {
  id: 'spicy-coconut-shrimp',
  title: 'Spicy Coconut Shrimp',
  description:
    'Juicy shrimp in a silky gochujang-coconut sauce. Big weeknight flavor in one skillet.',
  imageUrl: 'asset://spicy-coconut-shrimp',
  source: { type: 'repository', creator: 'FlexiCook Kitchen' },
  servings: 4,
  ingredients: [
    {
      id: 'shrimp',
      name: 'shrimp',
      quantity: 16,
      unit: 'oz',
      preparation: 'peeled and deveined',
      category: 'seafood',
      isPrimaryIngredient: true,
      scalingBehavior: 'linear',
    },
    {
      id: 'olive-oil',
      name: 'olive oil',
      quantity: 1,
      unit: 'tbsp',
      category: 'oil',
      scalingBehavior: 'limited',
    },
    {
      id: 'paprika',
      name: 'paprika',
      quantity: 1,
      unit: 'tsp',
      category: 'spice',
      scalingBehavior: 'limited',
    },
    {
      id: 'salt',
      name: 'salt',
      quantity: 0.75,
      unit: 'tsp',
      category: 'seasoning',
      scalingBehavior: 'limited',
    },
    {
      id: 'gochujang',
      name: 'gochujang',
      quantity: 2,
      unit: 'tbsp',
      category: 'spice',
      scalingBehavior: 'limited',
    },
    {
      id: 'coconut-milk',
      name: 'coconut milk',
      quantity: 13.5,
      unit: 'oz',
      category: 'sauce',
      scalingBehavior: 'linear',
    },
    {
      id: 'rice-vinegar',
      name: 'rice vinegar',
      quantity: 1,
      unit: 'tbsp',
      category: 'acid',
      scalingBehavior: 'linear',
    },
    {
      id: 'garlic',
      name: 'garlic',
      quantity: 2,
      unit: 'clove',
      preparation: 'finely chopped',
      category: 'aromatic',
      scalingBehavior: 'linear',
    },
  ],
  instructions: [
    {
      id: 'shrimp-step-1',
      order: 1,
      text: 'Pat the shrimp dry, then toss with {{paprika}} and {{salt}}.',
      ingredientRefs: ['shrimp', 'paprika', 'salt'],
      beginnerExplanation:
        'Pat {{shrimp}} dry with paper towel so it browns instead of steaming. Toss it evenly with {{paprika}} and {{salt}}.',
    },
    {
      id: 'shrimp-step-2',
      order: 2,
      text: 'Heat {{olive-oil}} in a large skillet over medium-high heat. Sear the shrimp for 1–2 minutes per side, then transfer to a plate.',
      ingredientRefs: ['olive-oil', 'shrimp'],
      durationSeconds: 240,
      technique: 'sear',
      beginnerExplanation:
        'Heat {{olive-oil}} in a large skillet over medium-high heat. Add {{shrimp}} in one layer. Cook until pink and lightly browned, 1–2 minutes per side, then move it to a plate.',
    },
    {
      id: 'shrimp-step-3',
      order: 3,
      text: 'Lower the heat to medium. Add {{garlic}} and cook until fragrant, about 30 seconds.',
      ingredientRefs: ['garlic'],
      durationSeconds: 30,
    },
    {
      id: 'shrimp-step-4',
      order: 4,
      text: 'Stir in {{gochujang}}, then slowly whisk in {{coconut-milk}} until smooth.',
      ingredientRefs: ['gochujang', 'coconut-milk'],
      beginnerExplanation:
        'Stir in {{gochujang}} for 20 seconds. Pour in {{coconut-milk}} a little at a time while stirring so the sauce becomes smooth.',
    },
    {
      id: 'shrimp-step-5',
      order: 5,
      text: 'Simmer uncovered for 4 minutes, stirring occasionally, until the sauce lightly coats a spoon.',
      durationSeconds: 240,
      technique: 'reduce',
      beginnerExplanation:
        'Let the sauce bubble gently, uncovered, for about 4 minutes. Stir occasionally. It is ready when it looks slightly thicker and leaves a thin coating on a spoon.',
    },
    {
      id: 'shrimp-step-6',
      order: 6,
      text: 'Stir in {{rice-vinegar}}. Return the shrimp and any juices to the pan; cook for 1 minute, just until warmed through.',
      ingredientRefs: ['rice-vinegar', 'shrimp'],
      durationSeconds: 60,
    },
  ],
  prepTimeMinutes: 10,
  cookTimeMinutes: 15,
  cuisine: ['Korean-inspired'],
  tags: ['Seafood', 'Quick', 'High Protein', 'One-pan', 'Asian'],
  difficulty: 'beginner',
  nutrition: { calories: 390, proteinGrams: 29, carbohydratesGrams: 10, fatGrams: 26 },
  createdAt,
  updatedAt: createdAt,
};

const lemonHerbChicken: Recipe = {
  id: 'lemon-herb-chicken',
  title: 'Lemon Herb Chicken',
  description: 'Golden chicken thighs and crisp green beans in a bright pan sauce.',
  imageUrl: 'asset://lemon-herb-chicken',
  source: { type: 'repository', creator: 'FlexiCook Kitchen' },
  servings: 4,
  ingredients: [
    { id: 'chicken', name: 'chicken thighs', quantity: 1.5, unit: 'lb', isPrimaryIngredient: true, category: 'chicken', scalingBehavior: 'linear' },
    { id: 'beans', name: 'green beans', quantity: 12, unit: 'oz', scalingBehavior: 'linear' },
    { id: 'oil', name: 'olive oil', quantity: 1, unit: 'tbsp', category: 'oil', scalingBehavior: 'limited' },
    { id: 'lemon', name: 'lemon juice', quantity: 2, unit: 'tbsp', scalingBehavior: 'linear' },
    { id: 'garlic', name: 'garlic', quantity: 3, unit: 'clove', scalingBehavior: 'linear' },
    { id: 'thyme', name: 'dried thyme', quantity: 1, unit: 'tsp', scalingBehavior: 'limited' },
    { id: 'salt', name: 'salt', quantity: 0.75, unit: 'tsp', scalingBehavior: 'limited' },
  ],
  instructions: [
    { id: 'c1', order: 1, text: 'Season {{chicken}} with {{thyme}} and {{salt}}.', ingredientRefs: ['chicken', 'thyme', 'salt'] },
    { id: 'c2', order: 2, text: 'Heat {{oil}} in a skillet. Cook the chicken until golden and cooked through, 5–7 minutes per side.', ingredientRefs: ['oil', 'chicken'], durationSeconds: 720, beginnerExplanation: 'Heat {{oil}} in a large skillet over medium heat. Add {{chicken}} smooth-side down. Cook without moving for 5–7 minutes per side, until deeply golden and no longer pink in the center.' },
    { id: 'c3', order: 3, text: 'Transfer the chicken. Add the green beans and cook until crisp-tender.', ingredientRefs: ['beans'], durationSeconds: 300 },
    { id: 'c4', order: 4, text: 'Add {{garlic}} for 30 seconds, then pour in {{lemon}} and scrape up the browned bits.', ingredientRefs: ['garlic', 'lemon'], technique: 'deglaze', beginnerExplanation: 'Add {{garlic}} and stir for 30 seconds. Pour in {{lemon}}, then use a wooden spoon to scrape the flavorful browned bits from the bottom of the pan.' },
    { id: 'c5', order: 5, text: 'Return the chicken to the pan and spoon the sauce over the top.' },
  ],
  prepTimeMinutes: 10,
  cookTimeMinutes: 22,
  cuisine: ['American'],
  tags: ['Chicken', 'High Protein', 'One-pan', 'Beginner Friendly'],
  difficulty: 'beginner',
  nutrition: { calories: 430, proteinGrams: 38 },
  createdAt,
  updatedAt: createdAt,
};

const tomatoRigatoni: Recipe = {
  id: 'roasted-tomato-rigatoni',
  title: 'Roasted Tomato Rigatoni',
  description: 'A silky, deeply tomatoey pasta with a short ingredient list.',
  imageUrl: 'asset://tomato-rigatoni',
  source: { type: 'repository', creator: 'FlexiCook Kitchen' },
  servings: 4,
  ingredients: [
    { id: 'pasta', name: 'rigatoni', quantity: 12, unit: 'oz', isPrimaryIngredient: true, category: 'pasta', scalingBehavior: 'linear' },
    { id: 'tomato', name: 'crushed tomatoes', quantity: 28, unit: 'oz', scalingBehavior: 'linear' },
    { id: 'cream', name: 'heavy cream', quantity: 0.5, unit: 'cup', scalingBehavior: 'linear' },
    { id: 'oil', name: 'olive oil', quantity: 1, unit: 'tbsp', scalingBehavior: 'limited' },
    { id: 'garlic', name: 'garlic', quantity: 3, unit: 'clove', scalingBehavior: 'linear' },
    { id: 'pepper', name: 'red pepper flakes', quantity: 0.5, unit: 'tsp', category: 'spice', scalingBehavior: 'limited' },
    { id: 'parmesan', name: 'parmesan', quantity: 0.5, unit: 'cup', scalingBehavior: 'linear' },
  ],
  instructions: [
    { id: 'p1', order: 1, text: 'Boil {{pasta}} in well-salted water until just tender. Reserve 1 cup pasta water.', ingredientRefs: ['pasta'], durationSeconds: 600 },
    { id: 'p2', order: 2, text: 'Warm {{oil}} and cook {{garlic}} with {{pepper}} for 30 seconds.', ingredientRefs: ['oil', 'garlic', 'pepper'] },
    { id: 'p3', order: 3, text: 'Add {{tomato}} and simmer for 10 minutes.', ingredientRefs: ['tomato'], durationSeconds: 600 },
    { id: 'p4', order: 4, text: 'Stir in {{cream}}, then toss with the pasta and {{parmesan}}. Loosen with pasta water as needed.', ingredientRefs: ['cream', 'pasta', 'parmesan'], beginnerExplanation: 'Lower the heat and stir in {{cream}}. Add the cooked {{pasta}} and {{parmesan}}. Toss until glossy, adding reserved pasta water 1 tablespoon at a time if the sauce feels too thick.' },
  ],
  prepTimeMinutes: 8,
  cookTimeMinutes: 22,
  cuisine: ['Italian-inspired'],
  tags: ['Pasta', 'Vegetarian', '30 minutes or less'],
  difficulty: 'beginner',
  nutrition: { calories: 610, proteinGrams: 21 },
  createdAt,
  updatedAt: createdAt,
};

const crispyTofuBowl: Recipe = {
  id: 'crispy-tofu-rice-bowl',
  title: 'Crispy Tofu Rice Bowl',
  description: 'Golden tofu, crunchy vegetables, and a punchy sesame-lime drizzle.',
  imageUrl: 'asset://crispy-tofu-bowl',
  source: { type: 'repository', creator: 'FlexiCook Kitchen' },
  servings: 4,
  ingredients: [
    { id: 'tofu', name: 'extra-firm tofu', quantity: 16, unit: 'oz', isPrimaryIngredient: true, category: 'vegetarian', scalingBehavior: 'linear' },
    { id: 'rice', name: 'cooked rice', quantity: 3, unit: 'cup', scalingBehavior: 'linear' },
    { id: 'edamame', name: 'shelled edamame', quantity: 1, unit: 'cup', scalingBehavior: 'linear' },
    { id: 'cucumber', name: 'cucumber', quantity: 1, unit: 'piece', scalingBehavior: 'linear' },
    { id: 'carrot', name: 'carrot', quantity: 2, unit: 'piece', scalingBehavior: 'linear' },
    { id: 'oil', name: 'avocado oil', quantity: 1.5, unit: 'tbsp', scalingBehavior: 'limited' },
    { id: 'lime', name: 'lime juice', quantity: 2, unit: 'tbsp', scalingBehavior: 'linear' },
    { id: 'sesame', name: 'sesame oil', quantity: 2, unit: 'tsp', scalingBehavior: 'limited' },
  ],
  instructions: [
    { id: 't1', order: 1, text: 'Pat {{tofu}} very dry and cut into bite-size cubes.', ingredientRefs: ['tofu'] },
    { id: 't2', order: 2, text: 'Heat {{oil}} in a skillet. Cook the tofu until crisp and golden on most sides.', ingredientRefs: ['oil', 'tofu'], durationSeconds: 600, beginnerExplanation: 'Heat {{oil}} in a nonstick skillet over medium-high. Add {{tofu}} in one layer. Let each side cook without moving for 2–3 minutes before turning so a golden crust can form.' },
    { id: 't3', order: 3, text: 'Whisk {{lime}} with {{sesame}} and a pinch of salt.', ingredientRefs: ['lime', 'sesame'] },
    { id: 't4', order: 4, text: 'Divide {{rice}} among bowls. Top with tofu, edamame, cucumber, and carrot; drizzle with the dressing.', ingredientRefs: ['rice', 'tofu', 'edamame', 'cucumber', 'carrot'] },
  ],
  prepTimeMinutes: 15,
  cookTimeMinutes: 15,
  cuisine: ['Asian-inspired'],
  tags: ['Vegetarian', 'High Protein', 'Asian', 'Beginner Friendly'],
  difficulty: 'beginner',
  nutrition: { calories: 480, proteinGrams: 24 },
  createdAt,
  updatedAt: createdAt,
};

const baseRecipes = [spicyCoconutShrimp, lemonHerbChicken, tomatoRigatoni, crispyTofuBowl];

const descriptors = [
  'Garlic',
  'Ginger',
  'Smoky',
  'Sesame',
  'Lemony',
  'Cozy',
  'Weeknight',
  'Golden',
  'Herby',
  'Crispy',
  'One-Pan',
  'Bright',
  'Creamy',
  'Roasted',
  'Quick',
];

const subjects = ['Chicken Skillet', 'Shrimp Bowl', 'Tomato Pasta', 'Tofu Dinner', 'Green Bean Supper', 'Coconut Curry', 'Rice Bowl', 'Rigatoni', 'Veggie Skillet'];

const cloneAsCatalogRecipe = (base: Recipe, index: number): Recipe => {
  const recipe = cloneRecipe(base);
  const prefix = `catalog-${index}`;
  const idMap = new Map(recipe.ingredients.map((ingredient) => [ingredient.id, `${prefix}-${ingredient.id}`]));
  recipe.ingredients = recipe.ingredients.map((ingredient) => ({
    ...ingredient,
    id: idMap.get(ingredient.id) ?? ingredient.id,
  }));
  recipe.instructions = recipe.instructions.map((step) => {
    let text = step.text;
    let beginnerExplanation = step.beginnerExplanation;
    idMap.forEach((newId, oldId) => {
      text = text.replaceAll(`{{${oldId}}}`, `{{${newId}}}`);
      beginnerExplanation = beginnerExplanation?.replaceAll(`{{${oldId}}}`, `{{${newId}}}`);
    });
    return {
      ...step,
      id: `${prefix}-${step.id}`,
      text,
      beginnerExplanation,
      ingredientRefs: step.ingredientRefs?.map((id) => idMap.get(id) ?? id),
    };
  });
  recipe.id = prefix;
  recipe.title = `${descriptors[index % descriptors.length]} ${subjects[index % subjects.length]}`;
  recipe.prepTimeMinutes = 8 + (index % 4) * 4;
  recipe.cookTimeMinutes = 14 + (index % 5) * 4;
  recipe.tags = [...new Set([...(recipe.tags ?? []), index % 3 === 0 ? 'Quick' : 'Weeknight'])];
  return recipe;
};

export const seedRecipes: Recipe[] = [
  ...baseRecipes,
  ...Array.from({ length: 116 }, (_, index) =>
    cloneAsCatalogRecipe(baseRecipes[index % baseRecipes.length], index + 1),
  ),
];

export const homeSections = [
  { title: 'Popular this week', subtitle: 'Recipes home cooks are adapting right now', recipeIds: seedRecipes.slice(0, 8).map((recipe) => recipe.id) },
  { title: 'Easy weeknight dinners', subtitle: 'Low effort, genuinely good', recipeIds: seedRecipes.slice(8, 16).map((recipe) => recipe.id) },
  { title: '30 minutes or less', subtitle: 'From fridge to table, fast', recipeIds: seedRecipes.filter((recipe) => (recipe.prepTimeMinutes ?? 0) + (recipe.cookTimeMinutes ?? 0) <= 30).slice(0, 8).map((recipe) => recipe.id) },
  { title: 'High-protein', subtitle: 'Satisfying meals that flex with your portions', recipeIds: seedRecipes.filter((recipe) => recipe.tags?.includes('High Protein')).slice(0, 8).map((recipe) => recipe.id) },
  { title: 'Beginner friendly', subtitle: 'Clear steps, helpful technique guidance', recipeIds: seedRecipes.filter((recipe) => recipe.difficulty === 'beginner').slice(12, 20).map((recipe) => recipe.id) },
  { title: 'Asian favorites', subtitle: 'Savory, bright, and adaptable', recipeIds: seedRecipes.filter((recipe) => recipe.tags?.includes('Asian')).slice(0, 8).map((recipe) => recipe.id) },
];

export const filterLabels = ['Quick', 'Chicken', 'Beef', 'Seafood', 'Pasta', 'Asian', 'High Protein', 'Vegetarian', 'Desserts', 'Beginner Friendly'] as const;
