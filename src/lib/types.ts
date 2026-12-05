export const ALLERGENS = [
  "Peanut",
  "Dairy",
  "Gluten",
  "Egg",
  "Soy",
  "Shellfish",
  "Sesame",
  "Tree Nut",
  "Fish",
] as const;

export interface RecipeEntry {
  id: string;
  name: string;
  description: string;
  difficulty: string | null;
  prepMinutes: number | null;
  cuisine: string;
  region: string | null;
  allergens: string[];
}

export interface RecipeSummary extends RecipeEntry {
  hasConflict: boolean;
  matchedAllergens: string[];
}

export interface RecipeIngredient {
  id: string;
  name: string;
  quantity: string;
  unit: string;
  optional: boolean;
  allergens: string[];
}

export interface RecipeDetailsData {
  id: string;
  name: string;
  description: string;
  difficulty: string | null;
  prepMinutes: number | null;
  cuisine: string;
  region: string | null;
  sourceUrl: string | null;
  ingredients: RecipeIngredient[];
  cookingSteps: string[];
}

export interface Substitute {
  unsafeIngredient: string;
  allergen: string;
  replacement: string;
  hops: number;
  notes?: string;
  sourceUrl?: string;
}

export interface RecipeDetailsResponse {
  recipe: RecipeDetailsData;
  substitutions: Substitute[];
}
