import RecipeExplorer from "@/components/RecipeExplorer";
import RecipeLoadError from "@/components/RecipeLoadError";
import { parseAllergens } from "@/lib/recipe-profile";
import { getRecipeCatalog } from "@/lib/recipes";

export default async function RecipeNetworkPage({ searchParams }: PageProps<"/recipes">) {
  const { allergen } = await searchParams;
  const initialAllergens = parseAllergens(allergen);
  let recipes;
  try {
    recipes = await getRecipeCatalog();
  } catch (error) {
    console.error("Unable to list recipes:", error);
    return <RecipeLoadError title="The recipe graph is unavailable" />;
  }
  return <RecipeExplorer key={JSON.stringify(initialAllergens)} recipes={recipes} initialAllergens={initialAllergens} />;
}
