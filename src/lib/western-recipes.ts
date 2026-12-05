import type { RecipeEntry } from "./types";

const westernMyPlateRecipes = new Set([
  "fish-tacos", "lentil-tacos", "pico-de-gallo", "enchilada-bake", "bean-enchiladas",
  "vegetable-tacos", "black-bean-burrito", "veggie-quesadillas", "turkey-stew", "chicken-mole",
  "chicken-stew", "baked-chicken", "chicken-salad", "roast-chicken", "beef-pot-roast",
  "citrus-chicken", "baked-fish", "salmon-loaf", "fish-spinach", "cajun-catfish",
  "salmon-burgers", "skillet-catfish", "zesty-lemon-fish", "pasta-salad", "anytime-pizza",
  "pasta-bolognese", "pasta-primavera", "skillet-lasagna", "tortilla-pizzas",
  "vegetable-pizza", "pasta-vegetables", "corn-soup", "3-can-chili", "lentil-soup",
  "lentil-stew", "potato-soup", "squash-soup", "white-chili", "garden-chili",
  "parsnip-soup", "pumpkin-soup", "gazpacho", "egg-salad", "taco-salad",
  "5-day-salad", "cuban-salad", "fruit-salad", "greek-salad", "citrus-salad",
  "potato-salad", "summer-salad", "bean-dip", "baked-beans", "black-beans",
  "creole-beans", "refried-beans", "basic-muffins", "oatmeal-bread", "fruit-smoothie",
  "spanish-omelet", "broccoli-omelet", "garden-frittata", "turnip-pancakes",
  "oat-bran-muffins", "spanish-frittata", "blueberry-muffins", "cornmeal-pancakes",
  "dirty-rice", "spanish-rice", "barley-jambalaya", "chicken-rice-soup", "cabbage-salad",
  "broccoli-salad", "glazed-carrots", "panned-cabbage", "broccoli-alfredo",
  "sweet-potato-pie", "sweet-potato-pone", "sweet-acorn-squash", "cream-broccoli-soup",
]);

const westernCuisines = new Set(["Italian", "Mexican"]);

export function isWesternRecipe(recipe: RecipeEntry) {
  return westernCuisines.has(recipe.cuisine)
    || (recipe.id.startsWith("myplate-") && westernMyPlateRecipes.has(recipe.id.slice("myplate-".length)));
}
