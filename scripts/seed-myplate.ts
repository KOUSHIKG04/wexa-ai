import { createHash } from "node:crypto";
import type { Driver } from "neo4j-driver";
import catalogData from "./myplate-recipes.json";

export interface CatalogRecipe {
  id: string;
  name: string;
  category?: string;
  description?: string;
  region?: string;
  prepMinutes?: number;
  sourceUrl: string;
  ingredients: {
    name: string;
    quantity: string;
    unit: string;
    allergens: string[];
    optional?: boolean;
  }[];
}

const myPlateRecipes: CatalogRecipe[] = catalogData;
const graphIngredients = new Map<string, string>([
  ["peanut butter", "peanut-butter"],
  ["peanuts", "peanuts"],
  ["peanuts, chopped", "peanuts"],
  ["firm tofu", "tofu"],
  ["firm tofu (14 ounces)", "tofu"],
  ["sesame oil", "sesame-oil"],
  ["grated parmesan cheese", "parmesan"],
  ["parmesan cheese", "parmesan"],
  ["parmesan cheese (grated)", "parmesan"],
  ["butter", "butter"],
  ["paneer", "paneer"],
  ["egg", "egg"],
  ["eggs", "egg"],
  ["large egg", "egg"],
  ["large eggs", "egg"],
  ["eggs, well beaten", "egg"],
  ["eggs, beaten", "egg"],
  ["whole wheat pasta", "wheat-pasta"],
  ["whole wheat pasta, cooked", "wheat-pasta"],
  ["low-fat milk", "milk"],
  ["non-fat dry milk", "milk"],
  ["non-fat (skim) milk", "milk"],
  ["milk, low-fat, 1%", "milk"],
  ["low-sodium soy sauce", "soy-sauce"],
  ["soy sauce, reduced-sodium", "soy-sauce"],
  ["soy sauce, reduced sodium", "soy-sauce"],
  ["reduced sodium soy sauce", "soy-sauce"],
]);

type AllergenSeed = ReadonlyArray<{ id: string; name: string }>;

export function seedMyPlate(driver: Driver, allergens: AllergenSeed) {
  if (myPlateRecipes.length !== 100) throw new Error("Expected 100 MyPlate recipes.");
  return seedSourcedCatalog(driver, allergens, myPlateRecipes, "MyPlate Kitchen", ["https://myplate.food/recipes/"]);
}

export async function seedSourcedCatalog(
  driver: Driver,
  allergens: AllergenSeed,
  recipes: CatalogRecipe[],
  collection: string,
  sourcePrefixes: string[],
) {
  const allowed = new Set(allergens.map(({ id }) => id));
  if (!recipes.length || new Set(recipes.map(({ id }) => id)).size !== recipes.length) {
    throw new Error(`Expected unique recipe IDs for ${collection}.`);
  }

  const ingredientRows = recipes.flatMap((recipe) => {
    if (!recipe.name || !recipe.ingredients.length || !sourcePrefixes.some((prefix) => recipe.sourceUrl.startsWith(prefix))) {
      throw new Error(`Incomplete source record for ${recipe.id}.`);
    }

    return recipe.ingredients.map((ingredient, position) => {
      if (!ingredient.name || ingredient.allergens.some((id) => !allowed.has(id))) {
        throw new Error(`Invalid ingredient in ${recipe.id}.`);
      }
      const label = ingredient.name.toLowerCase();
      const hash = createHash("sha256").update(label).digest("hex").slice(0, 24);
      return {
        recipeId: recipe.id,
        ingredientId: graphIngredients.get(label) ?? `${collection === "MyPlate Kitchen" ? "myplate" : "india"}-ingredient-${hash}`,
        name: ingredient.name,
        quantity: ingredient.quantity,
        unit: ingredient.unit,
        optional: ingredient.optional ?? false,
        allergens: ingredient.allergens,
        position,
      };
    });
  });

  const session = driver.session();
  try {
    const recipeCount = await session.executeWrite(async (transaction) => {
      await transaction.run(`
        UNWIND $allergens AS item
        MERGE (a:Allergen {id: item.id})
        SET a.name = item.name
      `, { allergens: allergens.map((item) => ({ ...item })) });

      await transaction.run(`
        UNWIND $recipes AS item
        MERGE (r:Recipe {id: item.id})
        SET r.name = item.name,
            r.description = item.description,
            r.prepMinutes = item.prepMinutes,
            r.sourceUrl = item.sourceUrl,
            r.collection = item.collection,
            r.region = item.region
      `, {
        recipes: recipes.map(({ id, name, category, description, region, prepMinutes, sourceUrl }) => ({
          id, name, sourceUrl, collection, region: region ?? null, prepMinutes: prepMinutes ?? null,
          description: description ?? `${category} from the USDA MyPlate Kitchen collection.`,
        })),
      });

      const relations = await transaction.run(`
        UNWIND $rows AS item
        MATCH (r:Recipe {id: item.recipeId})
        MERGE (i:Ingredient {id: item.ingredientId})
        SET i.name = coalesce(i.name, item.name)
        MERGE (r)-[contains:CONTAINS {position: item.position}]->(i)
        SET contains.displayName = item.name,
            contains.quantity = item.quantity,
            contains.unit = item.unit,
            contains.optional = item.optional
        RETURN count(DISTINCT r) AS recipes, count(contains) AS ingredients
      `, { rows: ingredientRows });

      const counts = relations.records[0];
      if (Number(counts?.get("recipes")) !== recipes.length || Number(counts?.get("ingredients")) !== ingredientRows.length) {
        throw new Error(`The graph did not receive the complete ${collection} catalog.`);
      }

      await transaction.run(`
        UNWIND $links AS item
        MATCH (i:Ingredient {id: item.ingredientId})
        MATCH (a:Allergen {id: item.allergen})
        MERGE (i)-[:TRIGGERS]->(a)
      `, {
        links: ingredientRows.flatMap(({ ingredientId, allergens }) => allergens.map((allergen) => ({ ingredientId, allergen }))),
      });
      return recipes.length;
    });
    console.log(`Seeded ${recipeCount} sourced recipes with ${ingredientRows.length} ingredient entries.`);
  } finally {
    await session.close();
  }
}
