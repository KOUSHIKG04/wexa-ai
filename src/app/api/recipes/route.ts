import { applyProfile, parseAllergens } from "@/lib/recipe-profile";
import { getRecipeCatalog } from "@/lib/recipes";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const allergens = parseAllergens(new URL(request.url).searchParams.getAll("allergen"));
    return Response.json({ recipes: applyProfile(await getRecipeCatalog(), allergens) });
  } catch (error) {
    console.error("Unable to list recipes:", error);
    return Response.json(
      { message: "The recipe database is temporarily unavailable. Please try again." },
      { status: 503 },
    );
  }
}
