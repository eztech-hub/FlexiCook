insert into storage.buckets (id, name, public)
values ('recipe-images', 'recipe-images', true)
on conflict (id) do nothing;

create policy "recipe_images_public_read" on storage.objects for select using (bucket_id = 'recipe-images');
create policy "recipe_images_user_insert" on storage.objects for insert to authenticated with check (bucket_id = 'recipe-images' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "recipe_images_user_update" on storage.objects for update to authenticated using (bucket_id = 'recipe-images' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "recipe_images_user_delete" on storage.objects for delete to authenticated using (bucket_id = 'recipe-images' and (storage.foldername(name))[1] = auth.uid()::text);

create or replace function public.save_recipe(recipe_payload jsonb)
returns text
language plpgsql
security invoker
set search_path = public
as $$
declare
  recipe_uuid text;
  ingredient jsonb;
  ingredient_position integer := 0;
  step jsonb;
  source jsonb;
begin
  if auth.uid() is null then raise exception 'Authentication required'; end if;
  recipe_uuid := coalesce(nullif(recipe_payload->>'id', ''), gen_random_uuid()::text);

  insert into public.recipes (id, owner_id, is_canonical, version_kind, title, description, image_url, servings, prep_time_minutes, cook_time_minutes, cuisine, tags, difficulty, nutrition)
  values (recipe_uuid, auth.uid(), false, 'original', recipe_payload->>'title', recipe_payload->>'description', recipe_payload->>'imageUrl', nullif(recipe_payload->>'servings','')::numeric, nullif(recipe_payload->>'prepTimeMinutes','')::integer, nullif(recipe_payload->>'cookTimeMinutes','')::integer, coalesce(array(select jsonb_array_elements_text(recipe_payload->'cuisine')), '{}'), coalesce(array(select jsonb_array_elements_text(recipe_payload->'tags')), '{}'), recipe_payload->>'difficulty', recipe_payload->'nutrition')
  on conflict (id) do update set title = excluded.title, description = excluded.description, image_url = excluded.image_url, servings = excluded.servings, prep_time_minutes = excluded.prep_time_minutes, cook_time_minutes = excluded.cook_time_minutes, cuisine = excluded.cuisine, tags = excluded.tags, difficulty = excluded.difficulty, nutrition = excluded.nutrition, updated_at = now()
  where recipes.owner_id = auth.uid();

  delete from public.recipe_ingredients where recipe_id = recipe_uuid;
  for ingredient in select * from jsonb_array_elements(recipe_payload->'ingredients') loop
    insert into public.recipe_ingredients (recipe_id, external_id, position, name, quantity, unit, display_quantity, preparation, optional, category, is_primary, scaling_behavior, substitution_options)
    values (recipe_uuid, ingredient->>'id', ingredient_position, ingredient->>'name', nullif(ingredient->>'quantity','')::numeric, ingredient->>'unit', ingredient->>'displayQuantity', ingredient->>'preparation', coalesce((ingredient->>'optional')::boolean, false), ingredient->>'category', coalesce((ingredient->>'isPrimaryIngredient')::boolean, false), coalesce(ingredient->>'scalingBehavior','linear'), ingredient->'substitutionOptions');
    ingredient_position := ingredient_position + 1;
  end loop;

  delete from public.recipe_steps where recipe_id = recipe_uuid;
  for step in select * from jsonb_array_elements(recipe_payload->'instructions') loop
    insert into public.recipe_steps (recipe_id, external_id, position, text, ingredient_refs, duration_seconds, technique, beginner_explanation)
    values (recipe_uuid, step->>'id', (step->>'order')::integer, step->>'text', coalesce(array(select jsonb_array_elements_text(step->'ingredientRefs')), '{}'), nullif(step->>'durationSeconds','')::integer, step->>'technique', step->>'beginnerExplanation');
  end loop;

  source := recipe_payload->'source';
  if source is not null then
    insert into public.recipe_sources (recipe_id, source_type, url, creator)
    values (recipe_uuid, source->>'type', source->>'url', source->>'creator')
    on conflict (recipe_id) do update set source_type = excluded.source_type, url = excluded.url, creator = excluded.creator;
  end if;
  return recipe_uuid;
end;
$$;

create or replace function public.save_recipe_adaptation(source_recipe_id text, adapted_recipe_payload jsonb, history_payload jsonb, version_kind text)
returns text
language plpgsql
security invoker
set search_path = public
as $$
declare
  adapted_id text;
begin
  if auth.uid() is null then raise exception 'Authentication required'; end if;
  adapted_recipe_payload := jsonb_set(adapted_recipe_payload, '{id}', to_jsonb(gen_random_uuid()::text));
  adapted_id := public.save_recipe(adapted_recipe_payload);
  update public.recipes set base_recipe_id = source_recipe_id, version_kind = save_recipe_adaptation.version_kind where id = adapted_id and owner_id = auth.uid();
  insert into public.recipe_adaptations (user_id, source_recipe_id, adapted_recipe_id, history)
  values (auth.uid(), source_recipe_id, adapted_id, history_payload);
  return adapted_id;
end;
$$;
