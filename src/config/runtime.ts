export type AppVariant = 'local' | 'cloud';
export type RecipeAIProviderName = 'local-rules' | 'ollama';

const appVariant: AppVariant =
  process.env.EXPO_PUBLIC_APP_VARIANT === 'cloud' ? 'cloud' : 'local';
const aiProvider: RecipeAIProviderName =
  process.env.EXPO_PUBLIC_RECIPE_AI_PROVIDER === 'ollama' ? 'ollama' : 'local-rules';

export const runtimeConfig = {
  appVariant,
  cloudEnabled: appVariant === 'cloud',
  aiProvider,
  localImportEndpoint:
    process.env.EXPO_PUBLIC_LOCAL_IMPORT_ENDPOINT ?? 'http://127.0.0.1:8787',
  ollamaModel: process.env.EXPO_PUBLIC_OLLAMA_MODEL ?? 'qwen2.5:7b',
} as const;

export const isLocalEdition = runtimeConfig.appVariant === 'local';
