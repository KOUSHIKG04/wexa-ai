# SafePlate

SafePlate is an Indian-first graph-powered recipe explorer built with Next.js and CognoDB. It
shows whether a recipe conflicts with selected allergens and finds safer
ingredient substitutions through one-hop and two-hop graph traversals.

## Links

- **Live application:** [wexa-ai-sepia.vercel.app](https://wexa-ai-sepia.vercel.app/)
- **Demo video:** [Google Drive link - recording](https://drive.google.com/file/d/1piJjsYcMMr-BOFvVmn8ZRgJnIqzBRjGh/view?usp=sharing)

## Screenshots

### Landing page

![SafePlate landing page](public/screenshots/landing-page.png)

### Recipe Network

![Recipe Network with Dairy selected](public/screenshots/recipe-network.png)

### Recipe details and substitutions

![Recipe details showing allergen conflicts and substitutions](public/screenshots/recipe-details.png)

## Use case

People with food allergies need to understand connections between recipes,
ingredients, allergens, and possible replacements. SafePlate lets a user select
allergens, compare safe and conflicting recipes, inspect the exact conflict, and
follow graph-powered substitution paths.

### Features

- Select one or more allergens to create a temporary safety profile.
- Compare safe and conflicting recipes without hiding either group.
- See which ingredients connect to selected allergens.
- Find safe one-hop and two-hop `CAN_REPLACE` substitution paths.
- Search recipes by name, description, or cuisine. Changing the allergen profile compares the loaded catalog locally.
- Browse regional Indian recipes by default or switch to the curated Western collection, which includes American, Latin American, and European dishes.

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
| `Recipe` | `id`, `name`, `description`, `difficulty`, `prepMinutes` |
| `Ingredient` | `id`, `name` |
| `Allergen` | `id`, `name` |
| `Cuisine` | `id`, `name` |

### Relationships

- `Recipe-[:CONTAINS {quantity, unit, optional}]->Ingredient`
- `Recipe-[:BELONGS_TO]->Cuisine`
- `Ingredient-[:TRIGGERS]->Allergen`
- `ReplacementIngredient-[:CAN_REPLACE {notes}]->Ingredient`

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
CognoDB is accessed from server-side Next.js Route Handlers through the official
Neo4j JavaScript driver.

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

The seed loads the original recipes, 100 MyPlate Kitchen entries, and 101 regional Indian recipes. It uses parameterized `UNWIND` queries and `MERGE`, so it can be rerun without duplicating data. To add only the 100 catalog entries to an existing SafePlate graph, point `.env.local` at the intended review database and run `npm run seed:catalog`. Use `npm run seed:india` to add the regional Indian collection without resetting the graph. Use `npm run seed:substitutions` to add or refresh recipe-specific links on an existing catalog. To clear a dedicated assignment database and reseed:

```bash
npm run seed:reset
```

### 4. Run the application

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Main queries

### Recipe safety comparison

Loads each recipe and its connected allergens once. The Recipe Network calculates `hasConflict` and `matchedAllergens` locally as the user changes their profile, and the recipe API applies the same comparison server-side. Matching and unmatched recipes remain visible.

### Recipe details

Traverses `Recipe -> CONTAINS -> Ingredient -> TRIGGERS -> Allergen` and returns
ingredient quantities, units, optional flags, and allergen connections for one
parameterized `$recipeId`.

### Multi-hop safe substitutions

The substitution query starts with an ingredient that triggers a selected
allergen, traverses one or two `CAN_REPLACE` relationships, and rejects any
replacement that triggers another selected allergen.

```cypher
MATCH (r:Recipe {id: $recipeId})-[:CONTAINS]->(unsafe:Ingredient)
MATCH (unsafe)-[:TRIGGERS]->(blocked:Allergen)
WHERE blocked.name IN $excludedAllergens

MATCH path = (replacement:Ingredient)-[:CAN_REPLACE*1..2]->(unsafe)
WHERE NOT EXISTS {
  MATCH (replacement)-[:TRIGGERS]->(replacementAllergen:Allergen)
  WHERE replacementAllergen.name IN $excludedAllergens
}

RETURN DISTINCT
  unsafe.name AS unsafeIngredient,
  blocked.name AS allergen,
  replacement.name AS replacement,
  length(path) AS hops
ORDER BY hops, replacement
LIMIT 20
```

All user-controlled values are passed as Cypher parameters instead of being
concatenated into query strings.

## Validation

```bash
npm run lint
npx tsc --noEmit
npm run build
```

The catalog is cached for one minute per server instance, and recipe pages stream a loading view while graph data is retrieved. Substitution paths are bounded to two hops and 20 results.

## Recipe sources

The Indian collection links to published recipes by [Swasthi Shreekanth](https://www.indianhealthyrecipes.com/) and [Dassana Amit](https://www.vegrecipesofindia.com/). The ingredient lists in SafePlate describe the specific versions stored in its graph. Published recipes and packaged products may use different ingredients.

The additional catalog entries use ingredient and quantity data from the [MyPlate Kitchen archive](https://myplate.food/recipes). Each entry links directly to its source for directions and preparation details. The graph records listed ingredients and possible alternatives. For ingredient labels and cross-contact guidance, see [FDA food allergy information](https://www.fda.gov/food/food-labeling-nutrition/food-allergies).

## Deployment

The application is deployed on Vercel. The production project requires these
environment variables:

- `COGNODB_URI`
- `COGNODB_USERNAME`
- `COGNODB_PASSWORD`

After deployment, `/api/health` should return `status: ok` and
`database: connected`.
