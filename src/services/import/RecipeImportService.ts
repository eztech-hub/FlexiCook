import type { Recipe } from '@/domain/recipe';
import type { RecipeAIService } from '@/services/ai/RecipeAIService';

export type ImportSource = 'instagram' | 'tiktok' | 'youtube' | 'web' | 'unknown';

export type ImportPreview = {
  source: ImportSource;
  recipe: Recipe;
  confidence: number;
  warnings: string[];
  requiresReview: boolean;
};

export type UrlExtractionResult = {
  recipe: Recipe;
  confidence: number;
  warnings: string[];
};

export interface RecipeUrlExtractionService {
  extract(url: string): Promise<UrlExtractionResult>;
}

export const detectImportSource = (url: string): ImportSource => {
  try {
    const host = new URL(url).hostname.toLowerCase();
    if (host.includes('instagram.com')) return 'instagram';
    if (host.includes('tiktok.com')) return 'tiktok';
    if (host.includes('youtube.com') || host.includes('youtu.be')) return 'youtube';
    return 'web';
  } catch {
    return 'unknown';
  }
};

export class RecipeImportService {
  constructor(
    private readonly aiService: RecipeAIService,
    private readonly urlExtractionService?: RecipeUrlExtractionService,
  ) {}

  async fromText(text: string): Promise<ImportPreview> {
    const recipe = await this.aiService.extractRecipe({ type: 'text', text });
    const missingQuantities = recipe.ingredients.filter(
      (ingredient) => ingredient.quantity === undefined,
    ).length;
    const warnings = missingQuantities
      ? [`${missingQuantities} ingredient quantities need review.`]
      : [];
    return {
      source: 'unknown',
      recipe,
      confidence: missingQuantities ? 0.7 : 0.95,
      warnings,
      requiresReview: true,
    };
  }

  async fromUrl(url: string, fallbackText?: string): Promise<ImportPreview> {
    const source = detectImportSource(url);
    if (source === 'unknown') throw new Error('Enter a complete URL beginning with https://');
    const extracted =
      !fallbackText && this.urlExtractionService
        ? await this.urlExtractionService.extract(url)
        : {
            recipe: await this.aiService.extractRecipe({ type: 'url', url, fallbackText }),
            confidence: fallbackText ? 0.82 : 0.65,
            warnings: ['Review the structured ingredients and quantities before saving.'],
          };
    return {
      source,
      recipe: {
        ...extracted.recipe,
        source: { ...extracted.recipe.source, type: source, url },
      },
      confidence: extracted.confidence,
      warnings: extracted.warnings,
      requiresReview: true,
    };
  }
}
