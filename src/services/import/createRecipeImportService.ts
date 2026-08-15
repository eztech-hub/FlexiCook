import { createRecipeAIService } from '@/services/ai/createRecipeAIService';
import { LocalUrlRecipeExtractionService } from './LocalUrlRecipeExtractionService';
import { RecipeImportService } from './RecipeImportService';

export const createRecipeImportService = (): RecipeImportService =>
  new RecipeImportService(
    createRecipeAIService(),
    new LocalUrlRecipeExtractionService(),
  );
