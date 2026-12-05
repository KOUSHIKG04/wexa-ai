import { notFound } from "next/navigation";
import RecipeDetails from "@/components/RecipeDetails";
import RecipeLoadError from "@/components/RecipeLoadError";
import { parseAllergens, parseRecipeCollection } from "@/lib/recipe-profile";
import { getRecipeDetails } from "@/lib/recipes";

export default async function RecipePage({ params, searchParams }: PageProps<"/recipes/[id]">) {
  const [{ id }, { allergen, collection }] = await Promise.all([params, searchParams]);
  const excludedAllergens = parseAllergens(allergen);
  const activeCollection = parseRecipeCollection(collection);
  let details;
  try {
    details = await getRecipeDetails(id, excludedAllergens);
  } catch (error) {
    console.error("Unable to load recipe:", error);
    return <RecipeLoadError title="We could not load this recipe" className="details-page" />;
  }
  if (!details) notFound();
  return <RecipeDetails data={details} excludedAllergens={excludedAllergens} collection={activeCollection} />;
}
