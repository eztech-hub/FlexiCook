import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
} from 'react';
import type {
  Recipe,
  RecipeAdaptation,
  RecipeConstraints,
  RecipeVersionState,
  SkillLevel,
  SubstitutionOption,
  Unit,
  UnitSystem,
} from '@/domain/recipe';
import type { SavedPost } from '@/domain/savedPost';
import {
  applyAdaptationToVersion,
  createVersionState,
  adaptRecipeByIngredient,
  restoreOriginalRecipe,
} from '@/engine/adaptRecipe';
import { adaptRecipeToConstraints } from '@/engine/constraints';
import { applySubstitution as applySubstitutionEngine } from '@/engine/substitutions';
import { seedRecipes } from '@/data/seedRecipes';
import {
  AsyncStorageAppStateRepository,
  createLocalBackup,
  parseLocalBackup,
  type Collection,
  type PersistedAppState,
} from '@/services/persistence/AppStateRepository';
import { SupabaseRecipeRepository } from '@/services/recipes/SupabaseRecipeRepository';
import { runtimeConfig } from '@/config/runtime';
import { useAuth } from './AuthProvider';

type AppState = PersistedAppState & {
  hydrated: boolean;
  persistenceError?: string;
  persistenceBlocked?: boolean;
};

type AppAction =
  | { type: 'hydrate'; payload: PersistedAppState | null }
  | { type: 'hydration-error'; message: string }
  | { type: 'replace-state'; payload: PersistedAppState }
  | { type: 'persistence-error'; message?: string }
  | { type: 'complete-onboarding'; skillLevel: SkillLevel; unitSystem: UnitSystem; interests: string[] }
  | { type: 'toggle-saved'; recipeId: string }
  | { type: 'mark-recent'; recipeId: string }
  | { type: 'save-version'; recipeId: string; version: RecipeVersionState }
  | { type: 'import-recipe'; recipe: Recipe }
  | { type: 'save-post'; post: SavedPost }
  | { type: 'remove-post'; postId: string }
  | { type: 'create-collection'; collection: Collection }
  | { type: 'toggle-collection-recipe'; collectionId: string; recipeId: string }
  | { type: 'set-preferences'; skillLevel?: SkillLevel; unitSystem?: UnitSystem };

const defaultPersistedState: PersistedAppState = {
  onboardingComplete: false,
  preferences: { skillLevel: 'beginner', unitSystem: 'us', interests: [] },
  savedIds: [],
  recentIds: [],
  collections: [
    { id: 'weeknight', name: 'Weeknight', recipeIds: [] },
    { id: 'high-protein', name: 'High Protein', recipeIds: [] },
    { id: 'date-night', name: 'Date Night', recipeIds: [] },
  ],
  savedPosts: [],
  importedRecipes: [],
  versions: {},
};

const initialState: AppState = { ...defaultPersistedState, hydrated: false };

const reducer = (state: AppState, action: AppAction): AppState => {
  switch (action.type) {
    case 'hydrate':
      return { ...defaultPersistedState, ...action.payload, hydrated: true };
    case 'hydration-error':
      return {
        ...defaultPersistedState,
        hydrated: true,
        persistenceBlocked: true,
        persistenceError: action.message,
      };
    case 'replace-state':
      return { ...action.payload, hydrated: true };
    case 'persistence-error':
      return state.persistenceError === action.message
        ? state
        : { ...state, persistenceError: action.message };
    case 'complete-onboarding':
      return {
        ...state,
        onboardingComplete: true,
        preferences: {
          skillLevel: action.skillLevel,
          unitSystem: action.unitSystem,
          interests: action.interests,
        },
      };
    case 'toggle-saved':
      return {
        ...state,
        savedIds: state.savedIds.includes(action.recipeId)
          ? state.savedIds.filter((id) => id !== action.recipeId)
          : [action.recipeId, ...state.savedIds],
      };
    case 'mark-recent':
      return {
        ...state,
        recentIds: [action.recipeId, ...state.recentIds.filter((id) => id !== action.recipeId)].slice(
          0,
          20,
        ),
      };
    case 'save-version':
      return { ...state, versions: { ...state.versions, [action.recipeId]: action.version } };
    case 'import-recipe':
      return {
        ...state,
        importedRecipes: [
          action.recipe,
          ...state.importedRecipes.filter((recipe) => recipe.id !== action.recipe.id),
        ],
      };
    case 'save-post':
      return {
        ...state,
        savedPosts: [
          action.post,
          ...state.savedPosts.filter((post) => post.canonicalUrl !== action.post.canonicalUrl),
        ],
      };
    case 'remove-post':
      return { ...state, savedPosts: state.savedPosts.filter((post) => post.id !== action.postId) };
    case 'create-collection':
      return { ...state, collections: [...state.collections, action.collection] };
    case 'toggle-collection-recipe':
      return {
        ...state,
        collections: state.collections.map((collection) =>
          collection.id !== action.collectionId
            ? collection
            : {
                ...collection,
                recipeIds: collection.recipeIds.includes(action.recipeId)
                  ? collection.recipeIds.filter((id) => id !== action.recipeId)
                  : [...collection.recipeIds, action.recipeId],
              },
        ),
      };
    case 'set-preferences':
      return {
        ...state,
        preferences: {
          ...state.preferences,
          skillLevel: action.skillLevel ?? state.preferences.skillLevel,
          unitSystem: action.unitSystem ?? state.preferences.unitSystem,
        },
      };
  }
};

type AdaptResult = { adaptation?: RecipeAdaptation; error?: string };

type AppContextValue = {
  state: AppState;
  recipes: Recipe[];
  getRecipe: (id: string) => Recipe | undefined;
  getVersion: (id: string) => RecipeVersionState | undefined;
  completeOnboarding: (skillLevel: SkillLevel, unitSystem: UnitSystem, interests: string[]) => void;
  toggleSaved: (recipeId: string) => void;
  markRecent: (recipeId: string) => void;
  adaptByIngredient: (recipeId: string, ingredientId: string, quantity: number, unit: Unit) => AdaptResult;
  adaptConstraints: (recipeId: string, constraints: RecipeConstraints) => AdaptResult;
  applySubstitution: (recipeId: string, ingredientId: string, option: SubstitutionOption) => AdaptResult;
  saveUserEdit: (recipe: Recipe) => void;
  restoreOriginal: (recipeId: string) => void;
  importRecipe: (recipe: Recipe) => void;
  savePost: (post: SavedPost) => void;
  removePost: (postId: string) => void;
  createCollection: (name: string) => void;
  toggleCollectionRecipe: (collectionId: string, recipeId: string) => void;
  setPreferences: (preferences: { skillLevel?: SkillLevel; unitSystem?: UnitSystem }) => void;
  exportLocalData: () => string;
  importLocalData: (value: string) => { error?: string };
};

const AppContext = createContext<AppContextValue | null>(null);
const persistence = new AsyncStorageAppStateRepository();
const remoteRecipes = new SupabaseRecipeRepository();

export function AppProvider({ children }: React.PropsWithChildren) {
  const { user } = useAuth();
  const [state, dispatch] = useReducer(reducer, initialState);

  useEffect(() => {
    let active = true;
    persistence
      .load()
      .then((persisted) => {
        if (active) dispatch({ type: 'hydrate', payload: persisted });
      })
      .catch(() => {
        if (active) {
          dispatch({
            type: 'hydration-error',
            message:
              'Local data could not be validated. It was left untouched; restore a backup from Local data tools.',
          });
        }
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!state.hydrated || state.persistenceBlocked) return;
    const {
      hydrated: _hydrated,
      persistenceError: _error,
      persistenceBlocked: _blocked,
      ...persisted
    } = state;
    const timeout = setTimeout(() => {
      persistence
        .save(persisted)
        .then(() => dispatch({ type: 'persistence-error', message: undefined }))
        .catch(() =>
          dispatch({
            type: 'persistence-error',
            message: 'Changes are available now but could not be saved on this device.',
          }),
        );
    }, 150);
    return () => clearTimeout(timeout);
  }, [state]);

  const recipes = useMemo(() => [...state.importedRecipes, ...seedRecipes], [state.importedRecipes]);

  const getRecipe = useCallback(
    (id: string) =>
      state.versions[id]?.workingRecipe ?? recipes.find((recipe) => recipe.id === id),
    [recipes, state.versions],
  );

  const getBaseVersion = useCallback(
    (recipeId: string): RecipeVersionState | undefined => {
      if (state.versions[recipeId]) return state.versions[recipeId];
      const recipe = recipes.find((candidate) => candidate.id === recipeId);
      return recipe ? createVersionState(recipe) : undefined;
    },
    [recipes, state.versions],
  );

  const saveAdaptation = useCallback(
    (recipeId: string, adaptation: RecipeAdaptation): AdaptResult => {
      const version = getBaseVersion(recipeId);
      if (!version) return { error: 'Recipe not found.' };
      const nextVersion = applyAdaptationToVersion(version, adaptation);
      dispatch({
        type: 'save-version',
        recipeId,
        version: nextVersion,
      });
      if (runtimeConfig.cloudEnabled && user) {
        void remoteRecipes
          .saveImported(version.originalRecipe)
          .then(() => remoteRecipes.saveVersion(nextVersion))
          .catch(() =>
            dispatch({
              type: 'persistence-error',
              message: 'Saved on this device, but cloud sync is temporarily unavailable.',
            }),
          );
      }
      return { adaptation };
    },
    [getBaseVersion, user],
  );

  const adaptByIngredient = useCallback(
    (recipeId: string, ingredientId: string, quantity: number, unit: Unit): AdaptResult => {
      const recipe = getRecipe(recipeId);
      if (!recipe) return { error: 'Recipe not found.' };
      try {
        return saveAdaptation(
          recipeId,
          adaptRecipeByIngredient({
            recipe,
            anchorIngredientId: ingredientId,
            targetQuantity: quantity,
            targetUnit: unit,
          }),
        );
      } catch (error) {
        return { error: error instanceof Error ? error.message : 'Could not adapt the recipe.' };
      }
    },
    [getRecipe, saveAdaptation],
  );

  const adaptConstraintsAction = useCallback(
    (recipeId: string, constraints: RecipeConstraints): AdaptResult => {
      const recipe = getRecipe(recipeId);
      if (!recipe) return { error: 'Recipe not found.' };
      try {
        return saveAdaptation(recipeId, adaptRecipeToConstraints(recipe, constraints));
      } catch (error) {
        return { error: error instanceof Error ? error.message : 'Could not adapt the recipe.' };
      }
    },
    [getRecipe, saveAdaptation],
  );

  const applySubstitution = useCallback(
    (recipeId: string, ingredientId: string, option: SubstitutionOption): AdaptResult => {
      const recipe = getRecipe(recipeId);
      if (!recipe) return { error: 'Recipe not found.' };
      try {
        return saveAdaptation(recipeId, applySubstitutionEngine(recipe, ingredientId, option));
      } catch (error) {
        return { error: error instanceof Error ? error.message : 'Could not apply the substitute.' };
      }
    },
    [getRecipe, saveAdaptation],
  );

  const value = useMemo<AppContextValue>(
    () => ({
      state,
      recipes,
      getRecipe,
      getVersion: (id) => state.versions[id],
      completeOnboarding: (skillLevel, unitSystem, interests) =>
        dispatch({ type: 'complete-onboarding', skillLevel, unitSystem, interests }),
      toggleSaved: (recipeId) => dispatch({ type: 'toggle-saved', recipeId }),
      markRecent: (recipeId) => dispatch({ type: 'mark-recent', recipeId }),
      adaptByIngredient,
      adaptConstraints: adaptConstraintsAction,
      applySubstitution,
      saveUserEdit: (recipe) => {
        const version = getBaseVersion(recipe.id);
        if (!version) return;
        const nextVersion: RecipeVersionState = {
          ...version,
          workingRecipe: { ...recipe, updatedAt: new Date().toISOString() },
          version: 'user-edited',
        };
        dispatch({ type: 'save-version', recipeId: recipe.id, version: nextVersion });
        if (runtimeConfig.cloudEnabled && user) {
          void remoteRecipes
            .saveImported(version.originalRecipe)
            .then(() => remoteRecipes.saveVersion(nextVersion))
            .catch(() =>
              dispatch({
                type: 'persistence-error',
                message: 'Edited on this device, but cloud sync is temporarily unavailable.',
              }),
            );
        }
      },
      restoreOriginal: (recipeId) => {
        const version = getBaseVersion(recipeId);
        if (version) {
          dispatch({ type: 'save-version', recipeId, version: restoreOriginalRecipe(version) });
        }
      },
      importRecipe: (recipe) => {
        dispatch({ type: 'import-recipe', recipe });
        if (runtimeConfig.cloudEnabled && user) {
          void remoteRecipes.saveImported(recipe).catch(() =>
            dispatch({
              type: 'persistence-error',
              message: 'Imported on this device, but cloud sync is temporarily unavailable.',
            }),
          );
        }
      },
      savePost: (post) => dispatch({ type: 'save-post', post }),
      removePost: (postId) => dispatch({ type: 'remove-post', postId }),
      createCollection: (name) =>
        dispatch({
          type: 'create-collection',
          collection: {
            id: `collection-${Date.now()}`,
            name: name.trim(),
            recipeIds: [],
          },
        }),
      toggleCollectionRecipe: (collectionId, recipeId) =>
        dispatch({ type: 'toggle-collection-recipe', collectionId, recipeId }),
      setPreferences: ({ skillLevel, unitSystem }) =>
        dispatch({ type: 'set-preferences', skillLevel, unitSystem }),
      exportLocalData: () => {
        const {
          hydrated: _hydrated,
          persistenceError: _error,
          persistenceBlocked: _blocked,
          ...persisted
        } = state;
        return createLocalBackup(persisted);
      },
      importLocalData: (value) => {
        try {
          dispatch({ type: 'replace-state', payload: parseLocalBackup(value) });
          return {};
        } catch (error) {
          return {
            error: error instanceof Error ? error.message : 'The backup could not be restored.',
          };
        }
      },
    }),
    [
      state,
      recipes,
      getRecipe,
      adaptByIngredient,
      adaptConstraintsAction,
      applySubstitution,
      getBaseVersion,
      user,
    ],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export const useApp = (): AppContextValue => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within AppProvider.');
  return context;
};
