export const LIST_RECIPES_QUERY = `
  MATCH (r:Recipe)
  OPTIONAL MATCH (r)-[:BELONGS_TO]->(c:Cuisine)
  OPTIONAL MATCH (r)-[:CONTAINS]->(:Ingredient)-[:TRIGGERS]->(a:Allergen)

  WITH
    r,
    c,
    collect(DISTINCT a.name) AS recipeAllergens

  RETURN
    r.id AS id,
    r.name AS name,
    r.description AS description,
    r.difficulty AS difficulty,
    r.prepMinutes AS prepMinutes,
    coalesce(r.collection, c.name, "Other") AS cuisine,
    r.region AS region,
    recipeAllergens AS allergens

  ORDER BY r.name, r.id
`;

export const RECIPE_DETAILS_QUERY = `
  MATCH (r:Recipe {id: $recipeId})
  MATCH (r)-[contains:CONTAINS]->(i:Ingredient)
  OPTIONAL MATCH (i)-[:TRIGGERS]->(a:Allergen)

  WITH
    r,
    i,
    contains,
    collect(DISTINCT a.name) AS ingredientAllergens

  ORDER BY coalesce(contains.position, 0), i.name

  WITH
    r,
    collect({
      id: i.id,
      name: coalesce(contains.displayName, i.name),
      quantity: contains.quantity,
      unit: contains.unit,
      optional: contains.optional,
      allergens: ingredientAllergens
    }) AS ingredients

  OPTIONAL MATCH (r)-[:BELONGS_TO]->(c:Cuisine)

  RETURN
    r.id AS id,
    r.name AS name,
    r.description AS description,
    r.difficulty AS difficulty,
    r.prepMinutes AS prepMinutes,
    coalesce(r.collection, c.name, "Other") AS cuisine,
    r.region AS region,
    r.sourceUrl AS sourceUrl,
    ingredients
`;

export const RECIPE_SUBSTITUTION_CANDIDATES_QUERY = `
  MATCH (r:Recipe {id: $recipeId})-[used:CONTAINS]->(unsafe:Ingredient)
  MATCH (unsafe)-[:TRIGGERS]->(blocked:Allergen)
  WHERE blocked.name IN $excludedAllergens

  MATCH path = (replacement:Ingredient)-[:CAN_REPLACE*1..2]->(unsafe)
  WHERE replacement <> unsafe
    AND all(edge IN relationships(path) WHERE
      edge.recipeId IS NULL OR (length(path) = 1 AND edge.recipeId = r.id)
    )

  OPTIONAL MATCH (replacement)-[:TRIGGERS]->(replacementAllergen:Allergen)

  WITH
    coalesce(used.displayName, unsafe.name) AS unsafeIngredient,
    blocked.name AS allergen,
    replacement.name AS replacement,
    collect(DISTINCT replacementAllergen.name) AS replacementAllergens,
    length(path) AS hops,
    CASE WHEN length(path) = 1 THEN head(relationships(path)).notes END AS notes,
    CASE WHEN length(path) = 1 THEN head(relationships(path)).sourceUrl END AS sourceUrl
  ORDER BY hops, sourceUrl IS NULL, notes

  WITH unsafeIngredient, allergen, toLower(replacement) AS replacementKey, replacementAllergens, head(collect({
    name: replacement, hops: hops, notes: notes, sourceUrl: sourceUrl
  })) AS candidate

  RETURN unsafeIngredient, allergen, candidate.name AS replacement, replacementAllergens,
    candidate.hops AS hops, candidate.notes AS notes, candidate.sourceUrl AS sourceUrl
  ORDER BY hops, unsafeIngredient, replacement, allergen
`;
