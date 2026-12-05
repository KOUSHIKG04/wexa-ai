import { parseAllergens } from "@/lib/recipe-profile";
import { getRecipeDetails } from "@/lib/recipes";

export const dynamic = "force-dynamic";

export async function GET(request: Request, { params }: RouteContext<"/api/recipes/[id]">) {
  try {
    const { id } = await params;
    const allergens = parseAllergens(new URL(request.url).searchParams.getAll("allergen"));
    const recipe = await getRecipeDetails(id, allergens);
    return recipe
      ? Response.json(recipe)
      : Response.json({ message: "Recipe not found." }, { status: 404 });
  } catch (error) {
    console.error("Unable to load recipe:", error);
    return Response.json(
      { message: "The recipe database is temporarily unavailable. Please try again." },
      { status: 503 },
    );
  }
}
