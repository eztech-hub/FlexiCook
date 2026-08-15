create extension if not exists pgcrypto;

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.recipes (
  id text primary key default gen_random_uuid()::text,
  owner_id uuid references auth.users(id) on delete cascade,
  base_recipe_id text references public.recipes(id) on delete set null,
  is_canonical boolean not null default false,
  version_kind text not null default 'original' check (version_kind in ('original', 'adapted', 'user-edited')),
  title text not null,
  description text,
  image_url text,
  servings numeric check (servings > 0),
  prep_time_minutes integer check (prep_time_minutes >= 0),
  cook_time_minutes integer check (cook_time_minutes >= 0),
  cuisine text[] not null default '{}',
  tags text[] not null default '{}',
  difficulty text check (difficulty in ('beginner', 'intermediate', 'advanced')),
  nutrition jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check ((is_canonical and owner_id is null) or (not is_canonical and owner_id is not null))
);

create table public.recipe_ingredients (
  id uuid primary key default gen_random_uuid(),
  external_id text not null,
  recipe_id text not null references public.recipes(id) on delete cascade,
  position integer not null check (position >= 0),
  name text not null,
  quantity numeric check (quantity >= 0),
  unit text check (unit in ('tsp','tbsp','cup','fl-oz','ml','L','oz','lb','g','kg','clove','can','piece','pinch')),
  display_quantity text,
  preparation text,
  optional boolean not null default false,
  category text,
  is_primary boolean not null default false,
  scaling_behavior text not null default 'linear' check (scaling_behavior in ('linear','limited','nonlinear','fixed')),
  substitution_options jsonb,
  unique (recipe_id, external_id)
);

create table public.recipe_steps (
  id uuid primary key default gen_random_uuid(),
  external_id text not null,
  recipe_id text not null references public.recipes(id) on delete cascade,
  position integer not null check (position > 0),
  text text not null,
  ingredient_refs text[] not null default '{}',
  duration_seconds integer check (duration_seconds > 0),
  technique text,
  beginner_explanation text,
  unique (recipe_id, external_id)
);

create table public.recipe_sources (
  id uuid primary key default gen_random_uuid(),
  recipe_id text not null unique references public.recipes(id) on delete cascade,
  source_type text not null check (source_type in ('instagram','tiktok','youtube','web','manual','repository')),
  url text,
  creator text,
  extraction_confidence numeric check (extraction_confidence between 0 and 1),
  raw_payload jsonb
);

create table public.saved_recipes (
  user_id uuid not null references auth.users(id) on delete cascade,
  recipe_id text not null references public.recipes(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, recipe_id)
);

create table public.collections (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.collection_recipes (
  collection_id uuid not null references public.collections(id) on delete cascade,
  recipe_id text not null references public.recipes(id) on delete cascade,
  position integer not null default 0,
  created_at timestamptz not null default now(),
  primary key (collection_id, recipe_id)
);

create table public.recipe_adaptations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  source_recipe_id text not null references public.recipes(id) on delete cascade,
  adapted_recipe_id text not null references public.recipes(id) on delete cascade,
  constraints jsonb not null default '{}',
  changes jsonb not null default '[]',
  warnings jsonb not null default '[]',
  history jsonb not null default '[]',
  created_at timestamptz not null default now()
);

create table public.substitutions (
  id uuid primary key default gen_random_uuid(),
  ingredient_name text not null,
  substitute_name text not null,
  quantity_multiplier numeric check (quantity_multiplier > 0),
  unit text,
  compatibility text not null check (compatibility in ('excellent','good','acceptable')),
  flavor_impact text,
  additional_adjustments jsonb not null default '[]',
  is_public boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.user_preferences (
  user_id uuid primary key references auth.users(id) on delete cascade,
  skill_level text not null default 'beginner' check (skill_level in ('beginner','comfortable','experienced')),
  unit_system text not null default 'us' check (unit_system in ('us','metric')),
  dietary_restrictions text[] not null default '{}',
  spice_preference text not null default 'original' check (spice_preference in ('mild','original','spicy')),
  equipment text[] not null default '{}',
  interests text[] not null default '{}',
  updated_at timestamptz not null default now()
);

create table public.pantry_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  ingredient_name text not null,
  state text not null check (state in ('have','low','dont-have')),
  quantity numeric,
  unit text,
  updated_at timestamptz not null default now(),
  unique (user_id, ingredient_name)
);

create index recipes_discovery_idx on public.recipes (is_canonical, created_at desc);
create index recipes_owner_idx on public.recipes (owner_id, updated_at desc);
create index recipes_tags_gin on public.recipes using gin (tags);
create index recipes_cuisine_gin on public.recipes using gin (cuisine);
create index recipe_ingredients_name_idx on public.recipe_ingredients using gin (to_tsvector('simple', name));
create index recipe_ingredients_recipe_idx on public.recipe_ingredients (recipe_id, position);
create index recipe_steps_recipe_idx on public.recipe_steps (recipe_id, position);

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id) values (new.id);
  insert into public.user_preferences (user_id) values (new.id);
  return new;
end;
$$;

create trigger on_auth_user_created after insert on auth.users
for each row execute procedure public.handle_new_user();

alter table public.profiles enable row level security;
alter table public.recipes enable row level security;
alter table public.recipe_ingredients enable row level security;
alter table public.recipe_steps enable row level security;
alter table public.recipe_sources enable row level security;
alter table public.saved_recipes enable row level security;
alter table public.collections enable row level security;
alter table public.collection_recipes enable row level security;
alter table public.recipe_adaptations enable row level security;
alter table public.substitutions enable row level security;
alter table public.user_preferences enable row level security;
alter table public.pantry_items enable row level security;

create policy "profiles_select_own" on public.profiles for select using (auth.uid() = id);
create policy "profiles_update_own" on public.profiles for update using (auth.uid() = id) with check (auth.uid() = id);

create policy "recipes_read_canonical_or_own" on public.recipes for select using (is_canonical or auth.uid() = owner_id);
create policy "recipes_insert_own" on public.recipes for insert with check (auth.uid() = owner_id and not is_canonical);
create policy "recipes_update_own" on public.recipes for update using (auth.uid() = owner_id and not is_canonical) with check (auth.uid() = owner_id and not is_canonical);
create policy "recipes_delete_own" on public.recipes for delete using (auth.uid() = owner_id and not is_canonical);

create policy "ingredients_read_visible_recipe" on public.recipe_ingredients for select using (exists (select 1 from public.recipes r where r.id = recipe_id and (r.is_canonical or r.owner_id = auth.uid())));
create policy "ingredients_write_own_recipe" on public.recipe_ingredients for all using (exists (select 1 from public.recipes r where r.id = recipe_id and r.owner_id = auth.uid())) with check (exists (select 1 from public.recipes r where r.id = recipe_id and r.owner_id = auth.uid()));
create policy "steps_read_visible_recipe" on public.recipe_steps for select using (exists (select 1 from public.recipes r where r.id = recipe_id and (r.is_canonical or r.owner_id = auth.uid())));
create policy "steps_write_own_recipe" on public.recipe_steps for all using (exists (select 1 from public.recipes r where r.id = recipe_id and r.owner_id = auth.uid())) with check (exists (select 1 from public.recipes r where r.id = recipe_id and r.owner_id = auth.uid()));
create policy "sources_read_visible_recipe" on public.recipe_sources for select using (exists (select 1 from public.recipes r where r.id = recipe_id and (r.is_canonical or r.owner_id = auth.uid())));
create policy "sources_write_own_recipe" on public.recipe_sources for all using (exists (select 1 from public.recipes r where r.id = recipe_id and r.owner_id = auth.uid())) with check (exists (select 1 from public.recipes r where r.id = recipe_id and r.owner_id = auth.uid()));

create policy "saved_own" on public.saved_recipes for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "collections_own" on public.collections for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "collection_recipes_own" on public.collection_recipes for all using (exists (select 1 from public.collections c where c.id = collection_id and c.user_id = auth.uid())) with check (exists (select 1 from public.collections c where c.id = collection_id and c.user_id = auth.uid()));
create policy "adaptations_own" on public.recipe_adaptations for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "substitutions_public_read" on public.substitutions for select using (is_public);
create policy "preferences_own" on public.user_preferences for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "pantry_own" on public.pantry_items for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
