import type { CatalogRecipe } from "./seed-myplate";

type Ingredient = readonly [name: string, quantity: string, unit: string, allergens?: string[]];

function dish(
  id: string,
  name: string,
  region: string,
  description: string,
  sourceUrl: string,
  ingredients: Ingredient[],
): CatalogRecipe {
  return {
    id: `india-${id}`, name, region, description, sourceUrl,
    ingredients: ingredients.map(([name, quantity, unit, allergens = []]) =>
      ({ name, quantity, unit, allergens })),
  };
}

const swasthi = "https://www.indianhealthyrecipes.com";
const dassana = "https://www.vegrecipesofindia.com";

// Ingredient lists describe the specific versions represented in the graph.
// Linked references may use other ingredients or optional alternatives.
export const indianRecipes = [
  dish("chitranna", "Chitranna (Lemon Rice)", "Karnataka", "Lemon rice with groundnuts and a curry leaf tempering.", swasthi + "/lemon-rice-recipe/", [
    ["Cooked rice", "3", "cups"], ["Peanuts", "¼", "cup", ["peanut"]], ["Lemon juice", "2", "tbsp"],
    ["Curry leaves", "1", "sprig"], ["Mustard seeds", "½", "tsp"], ["Urad dal", "1", "tsp"],
    ["Chana dal", "1", "tsp"], ["Green chilli", "1", ""], ["Turmeric", "¼", "tsp"], ["Coconut oil", "1", "tbsp"], ["Salt", "½", "tsp"],
  ]),
  dish("kanda-batata-poha", "Kanda Batata Poha", "Maharashtra", "Flattened rice with onion, potato, groundnuts, and lime.", swasthi + "/poha-recipe-kanda-batata-poha/", [
    ["Thick poha (flattened rice)", "2", "cups"], ["Onion", "1", ""], ["Potato", "1", ""], ["Peanuts", "¼", "cup", ["peanut"]],
    ["Mustard seeds", "½", "tsp"], ["Curry leaves", "1", "sprig"], ["Turmeric", "¼", "tsp"],
    ["Green chilli", "1", ""], ["Lime juice", "1", "tbsp"], ["Sunflower oil", "1", "tbsp"], ["Salt", "½", "tsp"],
  ]),
  dish("cabbage-thoran", "Cabbage Thoran", "Kerala", "Finely shredded cabbage with coconut, shallots, and mustard seeds.", swasthi + "/cabbage-thoran/", [
    ["Cabbage", "350", "g"], ["Grated coconut", "½", "cup"], ["Shallots", "3", ""], ["Green chilli", "1", ""],
    ["Mustard seeds", "½", "tsp"], ["Curry leaves", "1", "sprig"], ["Turmeric", "¼", "tsp"], ["Coconut oil", "1", "tbsp"], ["Salt", "½", "tsp"],
  ]),
  dish("chicken-chettinad", "Chicken Chettinad", "Tamil Nadu", "Chicken in a roasted coconut, fennel, and pepper masala.", swasthi + "/chicken-chettinad/", [
    ["Chicken", "500", "g"], ["Plain yoghurt", "¼", "cup", ["dairy"]], ["Sesame oil", "2", "tbsp", ["sesame"]],
    ["Grated coconut", "½", "cup"], ["Onion", "1", ""], ["Tomato", "1", ""], ["Ginger", "1", "inch"], ["Garlic", "4", "cloves"],
    ["Coriander seeds", "2", "tsp"], ["Fennel seeds", "1", "tsp"], ["Black peppercorns", "1", "tsp"],
    ["Dried red chillies", "3", ""], ["Curry leaves", "1", "sprig"], ["Turmeric", "¼", "tsp"], ["Salt", "¾", "tsp"],
  ]),
  dish("cholar-dal", "Cholar Dal", "West Bengal", "Bengal gram with fried coconut and whole spices.", dassana + "/cholar-dal-bengali-cholar-dal/", [
    ["Chana dal", "1", "cup"], ["Ghee", "1", "tbsp", ["dairy"]], ["Fresh coconut pieces", "¼", "cup"],
    ["Bay leaf", "1", ""], ["Green cardamom", "2", "pods"], ["Cinnamon", "1", "inch"], ["Cloves", "2", ""],
    ["Turmeric", "¼", "tsp"], ["Cumin seeds", "½", "tsp"], ["Sugar", "1", "tsp"], ["Salt", "½", "tsp"],
  ]),
  dish("chana-masala", "Punjabi Chana Masala", "Punjab", "Chickpeas simmered with onion, tomato, and ground spices.", dassana + "/chana-masala-recipe/", [
    ["Cooked chickpeas", "2", "cups"], ["Onion", "1", ""], ["Tomatoes", "2", ""], ["Ginger", "1", "inch"], ["Garlic", "3", "cloves"],
    ["Cumin seeds", "½", "tsp"], ["Coriander powder", "1", "tsp"], ["Garam masala", "½", "tsp"], ["Turmeric", "¼", "tsp"],
    ["Red chilli powder", "½", "tsp"], ["Amchur", "½", "tsp"], ["Sunflower oil", "1", "tbsp"], ["Salt", "½", "tsp"],
  ]),
  dish("gujarati-dal", "Gujarati Khatti Meethi Dal", "Gujarat", "Sweet-sour toor dal with jaggery, peanuts, and kokum.", dassana + "/gujarati-khatti-meethi-dal-recipe/", [
    ["Toor dal", "½", "cup"], ["Peanuts", "2", "tbsp", ["peanut"]], ["Jaggery", "1", "tbsp"], ["Dried kokum", "3", "pieces"],
    ["Tomato", "1", ""], ["Ghee", "1", "tbsp", ["dairy"]], ["Cumin seeds", "½", "tsp"], ["Mustard seeds", "½", "tsp"],
    ["Curry leaves", "1", "sprig"], ["Turmeric", "¼", "tsp"], ["Salt", "½", "tsp"],
  ]),
  dish("tomato-pappu", "Tomato Pappu", "Andhra Pradesh", "Toor dal cooked with ripe tomatoes and a curry leaf tadka.", dassana + "/tomato-dal-andhra-tomato-dal/", [
    ["Toor dal", "¾", "cup"], ["Tomatoes", "2", ""], ["Green chillies", "2", ""], ["Garlic", "3", "cloves"],
    ["Mustard seeds", "½", "tsp"], ["Cumin seeds", "½", "tsp"], ["Curry leaves", "1", "sprig"],
    ["Turmeric", "¼", "tsp"], ["Sunflower oil", "1", "tbsp"], ["Salt", "½", "tsp"],
  ]),
  dish("gatte-ki-sabzi", "Gatte Ki Sabzi", "Rajasthan", "Besan dumplings in spiced yoghurt gravy.", dassana + "/gatte-ki-sabji-recipe/", [
    ["Besan (gram flour)", "1", "cup"], ["Plain yoghurt", "1", "cup", ["dairy"]], ["Ajwain", "¼", "tsp"],
    ["Cumin seeds", "½", "tsp"], ["Coriander powder", "1", "tsp"], ["Turmeric", "¼", "tsp"],
    ["Red chilli powder", "½", "tsp"], ["Ghee", "1", "tbsp", ["dairy"]], ["Salt", "½", "tsp"],
  ]),
  dish("sabudana-khichdi", "Sabudana Khichdi", "Maharashtra", "Tapioca pearls tossed with potato, crushed peanuts, and lime.", dassana + "/sabudana-khichdi-navratri-vrat-recipe/", [
    ["Sabudana (tapioca pearls)", "1", "cup"], ["Peanuts", "½", "cup", ["peanut"]], ["Potato", "1", ""],
    ["Green chilli", "1", ""], ["Cumin seeds", "½", "tsp"], ["Lime juice", "1", "tbsp"], ["Ghee", "1", "tbsp", ["dairy"]], ["Salt", "½", "tsp"],
  ]),
  dish("sweet-lassi", "Sweet Lassi", "Punjab", "Chilled dahi blended with cardamom and sugar.", dassana + "/sweet-lassi-punjabi-lassi/", [
    ["Plain yoghurt", "2", "cups", ["dairy"]], ["Cold water", "½", "cup"], ["Sugar", "2", "tbsp"], ["Ground cardamom", "¼", "tsp"],
  ]),
  dish("aloo-chole", "Aloo Chole", "Punjab", "Potato and chickpeas in a tangy tomato masala.", dassana + "/aloo-chole-masala-aloo-chana/", [
    ["Cooked chickpeas", "2", "cups"], ["Potatoes", "2", ""], ["Tomatoes", "2", ""], ["Onion", "1", ""],
    ["Ginger", "1", "inch"], ["Cumin seeds", "½", "tsp"], ["Coriander powder", "1", "tsp"],
    ["Amchur", "½", "tsp"], ["Sunflower oil", "1", "tbsp"], ["Salt", "½", "tsp"],
  ]),
  dish("paruppu-rasam", "Paruppu Rasam", "Tamil Nadu", "A thin toor dal rasam with tamarind, tomato, and black pepper.", dassana + "/dal-rasam/", [
    ["Toor dal", "¼", "cup"], ["Tomato", "1", ""], ["Tamarind pulp", "1", "tbsp"], ["Black peppercorns", "½", "tsp"],
    ["Cumin seeds", "½", "tsp"], ["Mustard seeds", "½", "tsp"], ["Curry leaves", "1", "sprig"], ["Garlic", "2", "cloves"],
    ["Turmeric", "¼", "tsp"], ["Ghee", "1", "tsp", ["dairy"]], ["Salt", "½", "tsp"],
  ]),
  dish("kaju-curry", "Kaju Masala", "North India", "Cashews in a tomato and cream masala.", dassana + "/kaju-butter-masala-recipe/", [
    ["Cashews", "1", "cup", ["tree-nut"]], ["Tomatoes", "3", ""], ["Butter", "1", "tbsp", ["dairy"]],
    ["Heavy cream", "2", "tbsp", ["dairy"]], ["Ginger", "1", "inch"], ["Cumin seeds", "½", "tsp"],
    ["Kashmiri chilli powder", "½", "tsp"], ["Kasuri methi", "½", "tsp"], ["Salt", "½", "tsp"],
  ]),
  dish("gujarati-kadhi", "Gujarati Kadhi", "Gujarat", "A light dahi and besan kadhi with jaggery and curry leaves.", dassana + "/gujarati-kadhi-recipe-gujarati-kadhi/", [
    ["Plain yoghurt", "1", "cup", ["dairy"]], ["Besan (gram flour)", "2", "tbsp"], ["Jaggery", "1", "tbsp"],
    ["Ginger", "½", "inch"], ["Green chilli", "1", ""], ["Cumin seeds", "½", "tsp"], ["Mustard seeds", "½", "tsp"],
    ["Curry leaves", "1", "sprig"], ["Ghee", "1", "tbsp", ["dairy"]], ["Salt", "½", "tsp"],
  ]),
  dish("kala-chana-sundal", "Kala Chana Sundal", "Tamil Nadu", "Black chickpeas tempered with mustard and fresh coconut.", dassana + "/kala-chana-sundal-ganesh-chaturthi/", [
    ["Cooked kala chana", "2", "cups"], ["Grated coconut", "¼", "cup"], ["Mustard seeds", "½", "tsp"],
    ["Urad dal", "½", "tsp"], ["Dried red chillies", "2", ""], ["Curry leaves", "1", "sprig"],
    ["Coconut oil", "1", "tbsp"], ["Salt", "½", "tsp"],
  ]),
];
