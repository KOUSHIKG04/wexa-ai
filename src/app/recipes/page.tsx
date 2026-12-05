import RecipeExplorer from "@/components/RecipeExplorer";
import RecipeLoadError from "@/components/RecipeLoadError";
import { parseAllergens, parseRecipeCollection } from "@/lib/recipe-profile";
import { getRecipeCatalog } from "@/lib/recipes";

export default async function RecipeNetworkPage({ searchParams }: PageProps<"/recipes">) {
  const { allergen, collection } = await searchParams;
  const initialCollection = parseRecipeCollection(collection);
  const initialAllergens = parseAllergens(allergen);
  let recipes;
  try {
    recipes = await getRecipeCatalog();
  } catch (error) {
    console.error("Unable to list recipes:", error);
    return <RecipeLoadError title="The recipe graph is unavailable" className="network-page" />;
  }
  return <RecipeExplorer key={JSON.stringify([initialAllergens, initialCollection])}
    recipes={recipes}
    initialAllergens={initialAllergens}
    initialCollection={initialCollection} />;
}
