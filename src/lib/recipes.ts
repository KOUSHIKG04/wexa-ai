import { isInt } from "neo4j-driver";
import { driver } from "./db";
import recipeMethods from "./recipe-methods.json";
import { LIST_RECIPES_QUERY, RECIPE_DETAILS_QUERY, RECIPE_SUBSTITUTION_CANDIDATES_QUERY } from "./queries";
import type { RecipeDetailsResponse, RecipeEntry, RecipeIngredient } from "./types";

const cookingStepsById: Record<string, string[]> = recipeMethods;

const catalogTtlMs = 60_000;
let catalog: { expires: number; entries: RecipeEntry[] } | undefined;
let pendingCatalog: Promise<RecipeEntry[]> | undefined;

function toNumber(value: unknown) {
  return isInt(value) ? value.toNumber() : Number(value);
}

async function readCatalog(): Promise<RecipeEntry[]> {
  const result = await driver.executeQuery(LIST_RECIPES_QUERY);
  return result.records.map((record) => ({
    id: record.get("id"),
    name: record.get("name"),
    description: record.get("description"),
    difficulty: record.get("difficulty") ?? null,
    prepMinutes: record.get("prepMinutes") == null ? null : toNumber(record.get("prepMinutes")),
    cuisine: record.get("cuisine"),
    region: record.get("region") ?? null,
    allergens: record.get("allergens") ?? [],
  }));
}

export async function getRecipeCatalog() {
  if (catalog && catalog.expires > Date.now()) return catalog.entries;

  pendingCatalog ??= readCatalog()
    .then((entries) => {
      catalog = { entries, expires: Date.now() + catalogTtlMs };
      return entries;
    })
    .finally(() => { pendingCatalog = undefined; });
  return pendingCatalog;
}

export async function getRecipeDetails(recipeId: string, excludedAllergens: string[]): Promise<RecipeDetailsResponse | null> {
  const [details, paths] = await Promise.all([
    driver.executeQuery(RECIPE_DETAILS_QUERY, { recipeId }),
    excludedAllergens.length
      ? driver.executeQuery(RECIPE_SUBSTITUTION_CANDIDATES_QUERY, { recipeId, excludedAllergens })
      : undefined,
  ]);
  const record = details.records[0];
  if (!record) return null;

  const ingredients = (record.get("ingredients") as RecipeIngredient[]).map((ingredient) => ({
    ...ingredient,
    allergens: ingredient.allergens ?? [],
  }));

  const excluded = new Set(excludedAllergens);
  const substitutions = paths?.records
    .filter((path) => (path.get("replacementAllergens") as string[])
      .every((allergen) => !excluded.has(allergen)))
    .map((path) => ({
      unsafeIngredient: path.get("unsafeIngredient"),
      allergen: path.get("allergen"),
      replacement: path.get("replacement"),
      hops: toNumber(path.get("hops")),
      notes: path.get("notes") ?? undefined,
      sourceUrl: path.get("sourceUrl") ?? undefined,
    })) ?? [];

  return {
    recipe: {
      id: record.get("id"),
      name: record.get("name"),
      description: record.get("description"),
      difficulty: record.get("difficulty") ?? null,
      prepMinutes: record.get("prepMinutes") == null ? null : toNumber(record.get("prepMinutes")),
      cuisine: record.get("cuisine"),
      region: record.get("region") ?? null,
      sourceUrl: record.get("sourceUrl") ?? null,
      ingredients,
      cookingSteps: Object.hasOwn(cookingStepsById, recipeId) ? cookingStepsById[recipeId] : [],
    },
    substitutions,
  };
}
