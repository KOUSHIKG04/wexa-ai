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

export function profileQuery(allergens: string[]) {
  const query = new URLSearchParams();
  allergens.forEach((allergen) => query.append("allergen", allergen));
  return query.size ? `?${query.toString()}` : "";
}
