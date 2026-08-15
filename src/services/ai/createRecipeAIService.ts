import { runtimeConfig } from '@/config/runtime';
import type { RecipeAIService } from './RecipeAIService';
import { LocalRecipeAIService } from './LocalRecipeAIService';
import { OllamaRecipeAIService } from './OllamaRecipeAIService';

export const createRecipeAIService = (): RecipeAIService =>
  runtimeConfig.aiProvider === 'ollama'
    ? new OllamaRecipeAIService()
    : new LocalRecipeAIService();
