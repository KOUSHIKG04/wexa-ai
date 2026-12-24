# SafePlate

SafePlate is an Indian-first, graph-powered recipe explorer built with Next.js and
CognoDB. It compares 209 recipes against the allergens you avoid, shows which
ingredients match, and finds substitutions through one-hop and two-hop graph
traversals.

## Links

- **Live application:** [getsafeplate.vercel.app](https://getsafeplate.vercel.app/)
- **Demo video:** [Google Drive link - recording](https://drive.google.com/file/d/1piJjsYcMMr-BOFvVmn8ZRgJnIqzBRjGh/view?usp=sharing)

## Screenshots

### Landing page

![SafePlate landing page](public/screenshots/landing-page.png)

### Recipe Network

![Recipe Network with Dairy selected](public/screenshots/recipe-network.png)

### Recipe details and substitutions

![Recipe details showing matching ingredients, cooking steps, and substitutions](public/screenshots/recipe-details.png)

## Use case

People with food allergies need to understand connections between recipes,
ingredients, allergens, and possible replacements. SafePlate lets a user select
allergens, compare recipes with and without a recorded match, inspect the
matching ingredients, and review possible swaps.

### Features

**Recipe Network**

- Build a temporary allergen profile from nine allergens: Peanut, Dairy, Gluten, Egg, Soy, Shellfish, Sesame, Tree Nut, and Fish.
- See every recipe labelled "Allergen match" or "No recorded match", with totals for each. Matches are listed first and nothing is hidden.
- Switch between Indian recipes (the default), Western recipes, and Other cuisines.
- Search the current collection by dish name, description, cuisine, or region.
- Page through results 12 recipes at a time.

**Recipe details**

- Check ingredient quantities, optional ingredients, and linked allergens, with matching ingredients highlighted.
- Follow short cooking steps on the page, with a link to the original recipe where one is recorded.
- Review substitutions grouped by ingredient and labelled as a direct (one-hop) or indirect (two-hop) swap, with usage notes and references where recorded.
- Keep the selected allergens and collection when moving between a recipe and the Recipe Network. Both are stored in the URL.

"No recorded match" describes only the data in the graph. It does not guarantee
that a dish is safe, so check product labels and cross-contact risks.

### Recipe collections

| Collection | Recipes | Contents |
| --- | --- | --- |
| Indian recipes | 103 | Regional dishes from across India |
| Western recipes | 84 | Italian and Mexican recipes, plus selected MyPlate Kitchen entries |
| Other cuisines | 22 | Thai recipes and the remaining MyPlate Kitchen entries |

## Graph model

```mermaid
graph LR
    R[Recipe] -->|CONTAINS| I[Ingredient]
    R -->|BELONGS_TO| C[Cuisine]
    I -->|TRIGGERS| A[Allergen]
    S[Replacement Ingredient] -->|CAN_REPLACE| I
```

### Nodes and properties

| Label | Main properties |
| --- | --- |
| `Recipe` | `id`, `name`, `description`, `difficulty`, `prepMinutes`, `collection`, `region`, `sourceUrl` |
| `Ingredient` | `id`, `name` |
| `Allergen` | `id`, `name` |
| `Cuisine` | `id`, `name` |

### Relationships

- `Recipe-[:CONTAINS {quantity, unit, optional, displayName, position}]->Ingredient`
- `Recipe-[:BELONGS_TO]->Cuisine`
- `Ingredient-[:TRIGGERS]->Allergen`
- `ReplacementIngredient-[:CAN_REPLACE {notes, recipeId, sourceUrl}]->Ingredient`

Some properties are present only on imported recipes. A `CAN_REPLACE`
relationship with a `recipeId` applies only to that recipe; one without it is a
general swap. Cooking steps are stored in `src/lib/recipe-methods.json`, not in
the graph.

## Why a graph database?

SafePlate's useful answers depend on paths rather than isolated rows. The app
moves from a recipe to its ingredients and allergens, then traverses direct or
multi-hop replacement relationships. Cypher expresses this variable-length
traversal directly; a relational version would require several join tables and
recursive or repeated self-joins that become harder to extend and explain.

## Tech stack

- Next.js 16, React 19, and TypeScript
- Tailwind CSS 4
- CognoDB Cloud
- Official `neo4j-driver`
- Parameterized Cypher queries

Prisma and Drizzle are not used because this project uses a graph database.
CognoDB is accessed only on the server, from Server Components and Route Handlers,
through the official Neo4j JavaScript driver.

## Local setup

### 1. Install dependencies

```bash
npm install
```

### 2. Configure CognoDB

1. Create an account at [console.cognodb.com/signup](https://console.cognodb.com/signup).
2. Create a free `c0` instance and choose a region.
3. Save the generated password; it is displayed only once.
4. Copy the `bolt+s://...databases.cognodb.cloud` connection URI.
5. Use the username `cognodb` with the generated password.

Copy `.env.example` to `.env.local` and add your credentials:

```env
COGNODB_URI=bolt+s://your-instance-id.databases.cognodb.cloud
COGNODB_USERNAME=cognodb
COGNODB_PASSWORD=your-password
```

Do not commit `.env.local`.

### 3. Seed the graph

```bash
npm run seed
```

The seed loads 8 original recipes, 100 MyPlate Kitchen entries, 101 regional Indian recipes, and recipe-specific substitutions. It uses parameterized `UNWIND` queries and `MERGE`, so it can be rerun without duplicating data.

To update part of an existing SafePlate graph, use one of these commands:

| Command | What it loads |
| --- | --- |
| `npm run seed:catalog` | MyPlate Kitchen entries and recipe-specific substitutions |
| `npm run seed:india` | Regional Indian recipes and recipe-specific substitutions |
| `npm run seed:substitutions` | Recipe-specific substitutions only |

To clear a dedicated database and reseed it, run the command below. **It deletes
every node and relationship in the connected database.**

```bash
npm run seed:reset
```

### 4. Run the application

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Routes

| Route | Purpose |
| --- | --- |
| `/` | Landing page and a short guide |
| `/recipes` | Recipe Network |
| `/recipes/[id]` | Recipe details and substitutions |
| `GET /api/recipes` | All recipes compared with the selected allergens |
| `GET /api/recipes/[id]` | One recipe with its substitutions |
| `GET /api/health` | Database connection check |

The recipe pages and recipe APIs accept a repeated `allergen` parameter, for
example `/recipes?allergen=Dairy&allergen=Tree%20Nut`. The pages also accept
`collection=western` or `collection=other`; Indian recipes are the default.

## Main queries

### Recipe safety comparison

Loads each recipe and its connected allergens once. The Recipe Network calculates `hasConflict` and `matchedAllergens` locally as the user changes their profile, and the recipe API applies the same comparison server-side. Recipes with and without a match remain visible.

### Recipe details

Traverses `Recipe -> CONTAINS -> Ingredient -> TRIGGERS -> Allergen` and returns
ingredient quantities, units, optional flags, allergen connections, region, and
source link for one parameterized `$recipeId`.

### Multi-hop substitutions

The substitution query starts with an ingredient that triggers a selected
allergen and follows one or two `CAN_REPLACE` relationships. Recipe-specific
links are used only as direct swaps for their own recipe. The server then removes
any replacement that triggers another selected allergen.

This is the core of the query. The full version in
[`src/lib/queries.ts`](src/lib/queries.ts) also returns notes and references and
removes duplicate candidates.

```cypher
MATCH (r:Recipe {id: $recipeId})-[used:CONTAINS]->(unsafe:Ingredient)
MATCH (unsafe)-[:TRIGGERS]->(blocked:Allergen)
WHERE blocked.name IN $excludedAllergens

MATCH path = (replacement:Ingredient)-[:CAN_REPLACE*1..2]->(unsafe)
WHERE replacement <> unsafe
  AND all(edge IN relationships(path) WHERE
    edge.recipeId IS NULL OR (length(path) = 1 AND edge.recipeId = r.id)
  )

OPTIONAL MATCH (replacement)-[:TRIGGERS]->(replacementAllergen:Allergen)

RETURN
  coalesce(used.displayName, unsafe.name) AS unsafeIngredient,
  blocked.name AS allergen,
  replacement.name AS replacement,
  collect(DISTINCT replacementAllergen.name) AS replacementAllergens,
  length(path) AS hops
```

All user-controlled values are passed as Cypher parameters instead of being
concatenated into query strings.

## Validation

```bash
npm run lint
npx tsc --noEmit
npm run build
```

The catalog is cached for one minute per server instance, and recipe pages stream a loading view while graph data is retrieved. Substitution paths are bounded to two hops.

## Recipe sources

The Indian collection links to published recipes by [Swasthi Shreekanth](https://www.indianhealthyrecipes.com/) and [Dassana Amit](https://www.vegrecipesofindia.com/). The ingredient lists in SafePlate describe the specific versions stored in its graph. Published recipes and packaged products may use different ingredients.

The MyPlate Kitchen entries use ingredient and quantity data from the [MyPlate Kitchen archive](https://myplate.food/recipes). Each entry links directly to its source for directions and preparation details. The graph records listed ingredients and possible alternatives. For ingredient labels and cross-contact guidance, see [FDA food allergy information](https://www.fda.gov/food/food-labeling-nutrition/food-allergies).

## Deployment

The application is deployed on Vercel. The production project requires these
environment variables:

- `COGNODB_URI`
- `COGNODB_USERNAME`
- `COGNODB_PASSWORD`

After deployment, `/api/health` should return `status: ok` and
`database: connected`.
