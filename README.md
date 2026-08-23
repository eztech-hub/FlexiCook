# FlexiCook

**Recipes that adapt to you.**

FlexiCook is a mobile-first Expo recipe app built around one interaction: tap an ingredient, enter the amount you actually have, and receive a coherent recipe that is ready to cook. The default build is a **local desktop/web edition**: recipes, adaptations, saved items, collections, preferences, imports, and backups stay on the user’s computer. Arithmetic, unit conversion, measurement formatting, version restoration, and most scaling decisions are deterministic. Cloud services remain behind dormant interfaces for a later edition.

## What is implemented

- Four-tab Expo Router app: Home, Saved, Import, Profile
- Short onboarding for cooking confidence, measurement system, and interests
- 154 original structured recipes: four FlexiCook originals plus 150 popular dishes from around the world
- Full title, ingredient, cuisine, tag, time, and difficulty search architecture
- Ingredient-anchored and serving-based scaling
- `linear`, `limited`, `fixed`, and `nonlinear` scaling behavior
- Dimension-safe US/metric unit conversions
- Kitchen-friendly fractions and count ranges
- One-tap substitutions that modify the recipe and its rendered instructions
- Multi-constraint adaptation for amounts, unavailable ingredients, spice, skill, equipment, and servings
- Original/adapted version state with one-tap restore
- Beginner-aware instruction rendering
- Full-screen cook mode with referenced ingredient amounts, timers, and screen wake lock
- Saved recipes, recent recipes, and editable collections
- URL/text import service boundary, caption fallback, confidence-aware review, and manual creation
- Persistent social/web post bookmarks with public Open Graph thumbnails and one-tap access to the original post
- Supabase Auth client, relational Postgres schema, Storage bucket policies, and Row Level Security
- Offline-first demo mode using AsyncStorage when Supabase credentials are absent
- Local-first runtime mode with validated browser persistence and portable JSON backup/restore
- Loopback-only URL extraction companion for public Recipe JSON-LD pages
- Optional local Ollama integration; deterministic local rules remain the default
- Strict TypeScript and deterministic engine tests

## Quick start

The project targets Expo SDK 57 and requires Node.js 22.13 or newer. Node 24 LTS is recommended.

```bash
npm install
npm run local:web
```

This starts the Expo web app and FlexiCook’s loopback-only import service together. Open the URL printed by Expo. No account, Supabase project, or AI credential is required.

Use `npm start` when you only need Expo, or `npm run local:services` when the web app is already running and you only need URL extraction.

### Windows desktop executable

Build the self-contained portable Windows app with:

```bash
npm run package:windows
```

The finished app is `release/FlexiCook.exe`. It can be copied to another 64-bit Windows PC and launched directly; Node.js, Expo, a browser, and an installer are not required. The executable includes the production Expo web bundle and the local recipe-import service. Saved app data remains in the current Windows user profile.

For a local desktop preview using the same packaged-app protocol and security settings, run `npm run desktop`.

## Local edition

The local edition is selected by default or explicitly with:

```text
EXPO_PUBLIC_APP_VARIANT=local
EXPO_PUBLIC_RECIPE_AI_PROVIDER=local-rules
```

Local behavior:

- Application state is validated before it is hydrated from AsyncStorage.
- Invalid stored data is never overwritten automatically.
- Profile → **Local data & backups** exports or restores a versioned JSON backup.
- Text and manual imports are parsed on-device.
- URL import calls `http://127.0.0.1:8787`, where the bundled local companion reads public Recipe JSON-LD. It blocks local/private network targets, limits redirects, response size, and request time, and still requires user review.
- Saving a post uses the same guarded local companion to read public Open Graph title, description, creator, and thumbnail metadata. The bookmark remains saved even when a site withholds its preview.
- Instagram, TikTok, and YouTube links use pasted caption/recipe text when structured Recipe data is unavailable.
- Screenshot understanding remains optional because it requires a local vision model; pasting visible text is always available.

### Optional local Ollama insights

Install and run [Ollama](https://ollama.com/) separately, pull a model, and set:

```text
EXPO_PUBLIC_RECIPE_AI_PROVIDER=ollama
EXPO_PUBLIC_OLLAMA_MODEL=qwen2.5:7b
```

`npm run local:web` proxies requests from the browser to the Ollama process on `127.0.0.1:11434`, avoiding cloud APIs and browser CORS setup. Deterministic code still performs scaling, unit conversion, servings, formatting, and recipe-state transformations. If Ollama is disabled, every core cooking flow continues to work with local rules.

Useful checks:

```bash
npm test
npm run typecheck
npm run lint
npx expo export --platform web
```

## Core acceptance demo

1. Complete the short onboarding.
2. Open **Spicy Coconut Shrimp** from the first Home section.
3. Tap **shrimp**, change `16 oz` to `27 oz`, and tap **Adapt whole recipe**.
4. Confirm the green adapted-version banner and updated practical quantities.
5. Tap **rice vinegar**, choose **I don’t have this**, and apply **apple cider vinegar**.
6. Open **Adapt recipe**, choose **Mild** and **Beginner**, then adapt.
7. Enter **Cook mode** to see the adapted amounts embedded in the relevant steps.
8. Return to the recipe and use **Restore** to recover the canonical original.

The internal anchor factor in step 3 is exactly `27 / 16`. Linear ingredients receive that exact factor; limited ingredients use a conservative deterministic curve; fixed ingredients do not scale; nonlinear ingredients remain unchanged with a review warning.

## Architecture

```text
src/app/                 Expo Router screens and navigation
src/components/          Reusable consumer UI components
src/domain/              Zod schemas and recipe domain types
src/engine/              Pure scaling, constraints, conversion, formatting, rendering
src/data/                Original structured seed repository
src/services/ai/         Swappable AI service interface and offline mock
src/services/import/     Extraction orchestration, parsing, normalization, review draft
src/services/recipes/    Local and Supabase repository implementations
src/services/persistence Offline application-state persistence
src/services/auth/       Supabase Auth boundary
src/state/               React context orchestration; no recipe math lives here
src/ui/                  Design tokens and image resolver
supabase/migrations/      Postgres schema, RLS, RPC persistence, Storage policies
```

The app intentionally does not use a giant recipe service. UI components call state actions, which compose pure transformations and repository boundaries.

### Recipe state

Each adapted recipe keeps three concepts separate:

```text
canonical/imported original → current adapted version → optional user-edited version
```

`RecipeVersionState.originalRecipe` is cloned once and never mutated. Adaptations append structured change history and replace only `workingRecipe`. Restore clones the original back into the working slot.

### AI provider boundary

`RecipeAIService` defines:

- `extractRecipe`
- `suggestSubstitutions`
- `adaptRecipeToConstraints`
- `explainTechnique`

`MockRecipeAIService` keeps the entire UX demonstrable offline with a deterministic text parser and substitution catalog. To add a production provider, implement this interface, validate all returned recipes with `recipeSchema`, and inject the implementation into `RecipeImportService`. Do not put provider calls in React components.

## Future cloud edition

The Supabase repository, migrations, Auth boundary, Storage policies, and RLS are retained for the later cloud variant. They are inactive while `EXPO_PUBLIC_APP_VARIANT=local`.

To continue development of the cloud edition later:

1. Set `EXPO_PUBLIC_APP_VARIANT=cloud` and create a Supabase project.
2. Apply the SQL files in `supabase/migrations` in filename order, or run them with the Supabase CLI.
3. Copy `.env.example` to `.env.local`.
4. Set:

```text
EXPO_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=YOUR_ANON_KEY
```

Never place a service-role key in an Expo client. The migrations enable RLS for every user-owned table. Canonical recipes are public-read; imported and adapted versions are owner-only. Recipe images are public-read but can only be written below the authenticated user’s Storage folder.

The local recipe repository remains the source of truth in the local edition. Cloud hydration and synchronization should be completed as a separate variant rather than changing local behavior.

## Import behavior

- **Text:** parses explicit Ingredients and Instructions sections locally.
- **URL:** classifies Instagram, TikTok, YouTube, or general web sources, then delegates extraction. Demo mode accepts pasted caption/text as a graceful fallback.
- **Saved post:** stores a deduplicated Instagram, TikTok, YouTube, or web link separately from recipes, includes its public thumbnail when available, and reopens the original from Saved → Posts.
- **Screenshot:** the AI interface accepts image URIs. Demo mode directs the user to paste visible text rather than pretending OCR succeeded.
- **Manual:** creates text with explicit sections, normalizes it, then routes through the same structured review screen.

Every import is reviewed before save. Missing quantities produce warnings rather than silent guesses.

## Original assets and seed content

The recipe copy and quantities are original FlexiCook content informed by general culinary research; no third-party recipe article or copyrighted recipe corpus is copied into the app. The 150 global recipes use locally bundled, human-shot food photography sourced from Wikimedia Commons under public-domain, CC0, CC BY, or CC BY-SA terms. Creator, source-file, and license metadata is preserved in `src/data/recipePhotoCredits.ts`, linked from every recipe, and collected on the in-app photo credits page. The earlier generated image set is retained outside the active catalog under `assets/images/recipes/archive/ai-generated`. Global dish selection was cross-checked against the [TasteAtlas dishes index](https://www.tasteatlas.com/best/dishes), [TasteAtlas recipe index](https://www.tasteatlas.com/best-recipes-in-the-world), and the [HelloFresh Global Food Trends Report 2025](https://cdn.hellofresh.com/gb/content/HelloFresh_Global_Trend_Report_2025.pdf), then balanced across regions for practical home cooking.

## Deferred cloud/release work

- Load canonical repository content into Supabase and select the remote repository at runtime.
- Synchronize saved recipes, collections, preferences, and adapted versions in the cloud edition.
- Add EAS project identifiers, signing configuration, and store metadata.
- Add ingredient-density metadata before enabling volume-to-weight conversions.
- Wire screenshot input to an optional local vision model or a future cloud extraction provider.

These integrations do not block the complete offline acceptance flow.
