import { describe, expect, it } from 'vitest';
import { spicyCoconutShrimp } from '@/data/seedRecipes';
import { createVersionState } from '@/engine/adaptRecipe';
import {
  createLocalBackup,
  LocalDataValidationError,
  parseLocalBackup,
  type PersistedAppState,
} from './AppStateRepository';

const localState: PersistedAppState = {
  onboardingComplete: true,
  preferences: { skillLevel: 'beginner', unitSystem: 'us', interests: ['Seafood'] },
  savedIds: [spicyCoconutShrimp.id],
  recentIds: [],
  collections: [{ id: 'weeknight', name: 'Weeknight', recipeIds: [spicyCoconutShrimp.id] }],
  savedPosts: [],
  importedRecipes: [],
  versions: { [spicyCoconutShrimp.id]: createVersionState(spicyCoconutShrimp) },
};

describe('local data backup', () => {
  it('round-trips validated local state', () => {
    const restored = parseLocalBackup(createLocalBackup(localState));
    expect(restored).toEqual(localState);
  });

  it('rejects malformed or unversioned data', () => {
    expect(() => parseLocalBackup('{"savedIds":[]}')).toThrow(LocalDataValidationError);
    expect(() => parseLocalBackup('not json')).toThrow(/valid JSON/);
  });

  it('migrates version-one backups created before saved posts existed', () => {
    const legacyState = { ...localState };
    delete (legacyState as Partial<PersistedAppState>).savedPosts;
    const restored = parseLocalBackup(JSON.stringify({
      format: 'flexicook-local-backup',
      version: 1,
      exportedAt: new Date().toISOString(),
      state: legacyState,
    }));
    expect(restored.savedPosts).toEqual([]);
  });
});
