import type { ImageSource } from 'expo-image';

import { globalRecipeImages } from './globalRecipeImages';

const localImages: Record<string, ImageSource> = {
  ...globalRecipeImages,
  'asset://spicy-coconut-shrimp': require('../../assets/images/recipes/spicy-coconut-shrimp.webp'),
  'asset://lemon-herb-chicken': require('../../assets/images/recipes/lemon-herb-chicken.webp'),
  'asset://tomato-rigatoni': require('../../assets/images/recipes/tomato-rigatoni.webp'),
  'asset://crispy-tofu-bowl': require('../../assets/images/recipes/crispy-tofu-bowl.webp'),
};

export const resolveRecipeImage = (imageUrl?: string): ImageSource => {
  if (!imageUrl) return localImages['asset://crispy-tofu-bowl'];
  return localImages[imageUrl] ?? { uri: imageUrl };
};
