import type { Recipe } from '@/domain/recipe';

let currentDraft: Recipe | null = null;
let currentWarnings: string[] = [];

export const setImportDraft = (recipe: Recipe, warnings: string[] = []): void => {
  currentDraft = recipe;
  currentWarnings = warnings;
};

export const getImportDraft = (): { recipe: Recipe | null; warnings: string[] } => ({
  recipe: currentDraft,
  warnings: currentWarnings,
});

export const clearImportDraft = (): void => {
  currentDraft = null;
  currentWarnings = [];
};
