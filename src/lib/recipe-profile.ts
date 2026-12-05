import { isWesternRecipe } from "./western-recipes";
import { ALLERGENS, type RecipeEntry, type RecipeSummary } from "./types";

export function parseAllergens(values: string | string[] | undefined): string[] {
  const requested = new Set(Array.isArray(values) ? values : values ? [values] : []);
  return ALLERGENS.filter((allergen) => requested.has(allergen));
}

export function applyProfile(recipes: RecipeEntry[], allergens: string[]): RecipeSummary[] {
  const selected = new Set(allergens);
  const matches: RecipeSummary[] = [];
  const other: RecipeSummary[] = [];

  for (const recipe of recipes) {
    const matchedAllergens = recipe.allergens.filter((allergen) => selected.has(allergen));
    const hasConflict = matchedAllergens.length > 0;
    (hasConflict ? matches : other).push({ ...recipe, hasConflict, matchedAllergens });
  }

  return [...matches, ...other];
}

export const recipeCollections = [
  { value: "india", label: "Indian recipes" },
  { value: "western", label: "Western recipes" },
  { value: "other", label: "Other cuisines" },
] as const;

export type RecipeCollection = (typeof recipeCollections)[number]["value"];

export function getRecipeCollection(recipe: RecipeEntry): RecipeCollection {
  if (recipe.cuisine === "Indian") return "india";
  return isWesternRecipe(recipe) ? "western" : "other";
}

export function parseRecipeCollection(collection: string | string[] | undefined): RecipeCollection {
  if (collection === "western" || collection === "all") return "western";
  return collection === "other" ? "other" : "india";
}

export function profileQuery(allergens: string[], collection: RecipeCollection = "india") {
  const query = new URLSearchParams();
  allergens.forEach((allergen) => query.append("allergen", allergen));
  if (collection !== "india") query.set("collection", collection);
  return query.size ? `?${query.toString()}` : "";
}
