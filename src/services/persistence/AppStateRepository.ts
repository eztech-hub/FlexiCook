import AsyncStorage from '@react-native-async-storage/async-storage';
import { z } from 'zod';
import {
  recipeSchema,
  recipeVersionStateSchema,
  skillLevelSchema,
  unitSystemSchema,
} from '@/domain/recipe';
import { savedPostSchema } from '@/domain/savedPost';

export const collectionSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  recipeIds: z.array(z.string().min(1)),
});

export type Collection = z.infer<typeof collectionSchema>;

export const persistedAppStateSchema = z.object({
  onboardingComplete: z.boolean(),
  preferences: z.object({
    skillLevel: skillLevelSchema,
    unitSystem: unitSystemSchema,
    interests: z.array(z.string()),
  }),
  savedIds: z.array(z.string().min(1)),
  recentIds: z.array(z.string().min(1)),
  collections: z.array(collectionSchema),
  savedPosts: z.array(savedPostSchema).default([]),
  importedRecipes: z.array(recipeSchema),
  versions: z.record(z.string(), recipeVersionStateSchema),
});

export type PersistedAppState = z.infer<typeof persistedAppStateSchema>;

const localBackupSchema = z.object({
  format: z.literal('flexicook-local-backup'),
  version: z.literal(1),
  exportedAt: z.string(),
  state: persistedAppStateSchema,
});

export class LocalDataValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'LocalDataValidationError';
  }
}

export interface AppStateRepository {
  load(): Promise<PersistedAppState | null>;
  save(state: PersistedAppState): Promise<void>;
}

const storageKey = 'flexicook:app-state:v1';

export class AsyncStorageAppStateRepository implements AppStateRepository {
  async load(): Promise<PersistedAppState | null> {
    const value = await AsyncStorage.getItem(storageKey);
    if (!value) return null;
    try {
      const result = persistedAppStateSchema.safeParse(JSON.parse(value));
      if (!result.success) {
        throw new LocalDataValidationError(
          `Stored FlexiCook data is not valid: ${result.error.issues[0]?.message ?? 'unknown issue'}`,
        );
      }
      return result.data;
    } catch (error) {
      if (error instanceof LocalDataValidationError) throw error;
      throw new LocalDataValidationError('Stored FlexiCook data is not valid JSON.');
    }
  }

  async save(state: PersistedAppState): Promise<void> {
    const validated = persistedAppStateSchema.parse(state);
    await AsyncStorage.setItem(storageKey, JSON.stringify(validated));
  }
}

export const createLocalBackup = (state: PersistedAppState): string =>
  JSON.stringify(
    localBackupSchema.parse({
      format: 'flexicook-local-backup',
      version: 1,
      exportedAt: new Date().toISOString(),
      state,
    }),
    null,
    2,
  );

export const parseLocalBackup = (value: string): PersistedAppState => {
  try {
    const result = localBackupSchema.safeParse(JSON.parse(value));
    if (!result.success) {
      throw new LocalDataValidationError(
        `This is not a valid FlexiCook backup: ${result.error.issues[0]?.message ?? 'unknown issue'}`,
      );
    }
    return result.data.state;
  } catch (error) {
    if (error instanceof LocalDataValidationError) throw error;
    throw new LocalDataValidationError('This backup is not valid JSON.');
  }
};
