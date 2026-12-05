import type { Driver } from "neo4j-driver";

type Rule = {
  names: string[];
  replacement: string;
  allergens: string[];
  notes: string;
  sourceUrl: string;
  recipeIds: string[];
};

const fare = "https://www.foodallergy.org/living-food-allergies/food-allergy-essentials/common-allergens/substitutions";
const baking = "https://www.kingarthurbaking.com/learn/guides/gluten-free";
const sambar = "https://www.indianhealthyrecipes.com/andhra-sambar-recipe-how-to-make-south-indian-sambar/";
const raita = "https://www.vegrecipesofindia.com/palak-raita-vegan-palak-raita/";
const lassi = "https://www.veganricha.com/vegan-mango-lassi-recipe/";
const kadhi = "https://www.veganricha.com/spiced-yogurt-gravy-with-baked-broccoli/";
const handvo = "https://www.sanjanafeasts.co.uk/2021/07/perfect-handvo-gujarati-lentil-cake/";
const malai = "https://www.vegrecipesofindia.com/methi-matar-malai-recipe-methi-matar-malai/";
const seedGarnish = "https://www.foodallergy.org/resources/feasting-fare-granola";
const chickpeaTofu = "https://www.veganricha.com/chickpea-flour-tofu/";
const chickpeaOmelet = "https://www.veganricha.com/chickpea-flour-omelette-with-spinach/";
const sweetPotatoPie = "https://www.veganricha.com/vegan-sweet-potato-pie-bars/";
const glutenFreeParatha = "https://coeliac.org.au/wp-content/uploads/file-asset/HindiCompilationEnglish.pdf#page=8";

function rule(
  names: string[],
  replacement: string,
  notes: string,
  sourceUrl: string,
  recipeIds: string[] = [],
  allergens: string[] = [],
): Rule {
  return { names: names.map((name) => name.toLowerCase()), replacement, notes, sourceUrl, recipeIds, allergens };
}

// These rules resolve exact recorded ingredient labels. Recipe IDs narrow swaps
// whose cooking method or role varies by dish.
const rules = [
  rule(["Ghee", "Peanut oil", "Sesame oil"], "Sunflower oil",
    "Use a plain sunflower oil for tempering, pan cooking, or brushing. It changes the flavor.",
    sambar),
  rule(["Ghee"], "Coconut oil", "Use edible coconut oil for the spice tempering.",
    "https://www.vegrecipesofindia.com/sambhar-recipe-a-method-made-easy/",
    ["india-andhra-sambar-recipe-how-to-make-south-indian-sambar"]),
  rule(["butter (or margarine)", "margarine or butter", "unsalted butter (melted)", "unsalted margarine or butter"],
    "Milk-free baking spread", "Choose a spread suited to the recipe and check its oils and other ingredients.", fare),
  rule(["1% low fat milk", "1% low-fat milk", "2% milk", "fat-free milk",
    "fat-free milk (1/2 cup optional, only if adding carrots, raisins or walnuts)",
    "low-fat milk, divided (1/8 cup or 2 tablespoons is used later in the recipe)",
    "milk (fat-free)", "non-fat milk", "low-fat milk", "milk"], "Plain unsweetened rice milk",
    "Use unsweetened rice milk. Soups and sauces may be thinner.", fare),
  rule(["evaporated milk"], "Plain unsweetened rice milk",
    "Use an adjusted pancake batter because rice milk is thinner than evaporated milk.", fare,
    ["myplate-cornmeal-pancakes"]),
  rule(["(8 ounce) container low-fat vanilla yogurt", "(8 ounce) container of yogurt, low-fat piña colada",
    "low-fat plain yogurt", "low-fat plain yogurt (or vanilla)", "non-fat yogurt", "plain yogurt, non-fat",
    "yogurt (plain, non-fat)", "yogurt, non-fat plain", "yogurt, plain, fat-free"],
    "Plain coconut yogurt", "Use plain dairy-free yogurt and check any flavorings on the label.", raita),
  rule(["Curd", "Yogurt"], "Plain coconut yogurt", "Use unsweetened coconut yogurt in the raita or chaat.", raita,
    ["india-onion-raita", "india-cucumber-raita", "india-chana-chaat"]),
  rule(["Curd"], "Plain coconut yogurt", "Use it in a dairy-free Handvo batter.", handvo, ["india-handvo"]),
  rule(["Curd"], "Plain soy yogurt", "Use it in a dairy-free Handvo batter if you tolerate soy.", handvo, ["india-handvo"], ["soy"]),
  rule(["Plain yoghurt"], "Plain coconut yogurt", "Blend with the water and seasonings for a dairy-free lassi.", lassi, ["india-sweet-lassi"]),
  rule(["Plain yoghurt"], "Plain soy yogurt", "Blend with the water and seasonings for a dairy-free lassi if you tolerate soy.", lassi, ["india-sweet-lassi"], ["soy"]),
  rule(["Plain yoghurt", "Fresh full fat curd"], "Plain coconut yogurt",
    "Use a tested plant-yogurt gravy method. Add the yogurt gently to avoid splitting.", kadhi,
    ["india-gujarati-kadhi", "india-gatte-ki-sabzi", "india-rajma-madra"]),
  rule(["Curd", "Yogurt"], "Plain coconut yogurt",
    "Use an unsweetened product for the dough and adjust liquid as needed.", handvo,
    ["india-methi-thepla", "india-methi-paratha"]),
  rule(["Curd"], "Lemon juice", "Use lemon for tang in a Kerala avial variation.",
    "https://www.indianhealthyrecipes.com/avial-recipe-kerala-avial-recipe/", ["india-avial"]),
  rule(["Plain yoghurt"], "Plain coconut yogurt", "Use an unsweetened product in the marinade.", kadhi, ["india-chicken-chettinad"]),
  rule(["Curd chilies"], "Dried red chillies", "Use plain dried chillies for tempering. The fermented flavor will change.", sambar),
  rule(["Heavy cream"], "Coconut cream", "Stir in unsweetened coconut cream. It adds a coconut flavor.", malai),
  rule(["Monterey Jack cheese, reduced-fat", "Monterey Jack cheese, shredded", "cheddar cheese (shredded)",
    "cheddar cheese, low-fat, shredded", "low-fat cheddar cheese, shredded", "mozzarella cheese, part-skim shredded",
    "part skim mozzarella cheese, shredded", "part-skim mozzarella cheese, shredded", "part-skim mozzarella or cheddar cheese, shredded"],
    "Coconut-based dairy-free cheese shreds", "Choose a cooking variety and check the label for other allergens.", fare),
  rule(["container of ricotta cheese, part-skim, 15 ounces (or cottage cheese)", "ricotta cheese", "crumbled feta cheese"],
    "Firm tofu (crumbled)", "Crumble and season it. The texture and flavor will differ from cheese.", fare, [], ["soy"]),
  rule(["container of ricotta cheese, part-skim, 15 ounces (or cottage cheese)", "ricotta cheese", "crumbled feta cheese"],
    "Chickpea-flour tofu (crumbled)", "Use the soy-free chickpea preparation and season to match the dish.", chickpeaTofu),
  rule(["reduced-fat Parmesan cheese"], "Nutritional yeast", "Use as a savory seasoning. It does not melt like Parmesan.", fare),
  rule(["dried egg mix (or 1 egg)", "hard boiled eggs, finely chopped", "hard-cooked egg (finely chopped)"],
    "Chickpea-flour tofu (crumbled)", "Use the chickpea preparation as a cooked crumble or topping.", chickpeaTofu),
  rule(["egg whites", "egg whites (from 8 eggs)", "egg", "eggs", "large eggs"], "Chickpea-flour omelet batter",
    "Use a tested chickpea-flour omelet or frittata method. This is a dish adaptation.",
    chickpeaOmelet, ["myplate-spanish-omelet", "myplate-broccoli-omelet", "myplate-garden-frittata", "myplate-spanish-frittata"]),
  rule(["large egg whites"], "Cornstarch-based pie filling",
    "Follow an egg-free sweet potato pie method. Cornstarch needs a different filling ratio.", sweetPotatoPie,
    ["myplate-sweet-potato-pie"]),
  rule(["light mayonnaise", "mayonnaise", "mayonnaise, light or low-fat", "mayonnaise, low-fat",
    "reduced-fat mayonnaise", "salad dressing (mayonnaise-type)"], "Egg-free sunflower-oil mayonnaise",
    "Use an egg-free version made with sunflower oil and check the full ingredient label.", fare),
  rule(["(4-ounces each) tilapia fillets (or any white fish)", "4-ounce catfish filets",
    "catfish fillets, frozen, thawed, drained (about 4 fillets)", "fish fillets (whitefish, cod, or halibut)",
    "fish fillets (whitefish, trout, or tilapia)", "skinless cod fillets", "canned salmon"], "Chickpea-flour tofu",
    "Use the chickpea preparation as an alternate protein and follow its own cooking method.", chickpeaTofu),
  rule(["(16 ounces) salmon", "(16 ounces) salmon (OR two 5 oz cans of tuna in water, drained)"],
    "Mashed cooked chickpeas", "Use a tested chickpea patty or loaf method because the binder and cooking time differ.",
    chickpeaTofu),
  rule(["(4-inch) corn tortillas (or flour tortillas)", "(6 inch) flour tortillas", "medium whole wheat tortillas"],
    "Gluten-free corn tortillas", "Choose tortillas made without wheat and check labels for other allergens.", fare),
  rule(["all-purpose flour", "whole wheat flour"], "Gluten-free all-purpose baking blend",
    "Use a blend intended for muffins or pancakes and follow its directions.", baking,
    ["myplate-basic-muffins", "myplate-turnip-pancakes"]),
  rule(["all-purpose flour", "whole wheat flour"], "Gluten-free bread flour",
    "Use a tested gluten-free yeast bread method and check the oats separately.", baking, ["myplate-oatmeal-bread"]),
  rule(["Atta"], "Sorghum and pearl millet flour blend",
    "Use a tested millet thalipeeth dough. It handles differently from wheat.",
    "https://signatureconcoctions.com/recipes/methi-kanda-thalipeeth/", ["india-thalipeeth"]),
  rule(["Wheat flour", "Whole wheat flour"], "Gluten-free paratha flour blend",
    "Use the proportions and rolling method from a tested gluten-free flatbread variant.", glutenFreeParatha,
    ["india-methi-thepla", "india-methi-paratha", "india-palak-paratha", "india-missi-roti"]),
  rule(["Whole wheat flour"], "Finger millet flour",
    "Use the hot-water ragi rotti method. This is a different dough rather than a one-for-one flour swap.",
    "https://www.indianhealthyrecipes.com/ragi-roti-recipe/", ["india-ragi-roti"]),
  rule(["Broken wheat"], "Hulled foxtail millet",
    "Follow a millet khichdi method and adjust the cooking liquid.",
    "https://www.indianhealthyrecipes.com/millet-khichdi-korra-khichdi-korra-biyyam-khichdi/"),
  rule(["bread (crusts removed and discarded)", "bread crumbs, soft", "cracker crumbs, coarse"],
    "Gluten-free bread or crumbs", "Match the texture called for and check that the product fits the rest of your profile.", fare),
  rule(['mini baguette or Italian bread, about 9" long (split lengthwise, or 2 split English muffins)'],
    "Gluten-free pizza base", "Use a prepared base and follow its baking directions.", baking),
  rule(["lasagna noodles (or 4 cups of any other type of pasta, uncooked)"], "Gluten-free lasagna sheets",
    "Choose a gluten-free sheet and follow the cooking directions on the package.", fare),
  rule(["pasta (cooked)", "pasta, uncooked"], "Rice-and-corn pasta",
    "Look for a gluten-free product and cook according to its package directions.", fare),
  rule(["instant pearl barley", "pearl barley, uncooked"], "Brown rice",
    "Use brown rice as the grain and adjust cooking time and liquid.", fare),
  rule(["unbaked pie crust, 9-inch"], "Gluten-free pie crust",
    "Check the crust for other allergens and follow its baking instructions.", baking),
  rule(["creamy peanut butter"], "Unsweetened sunflower-seed butter", "Use plain seed butter for body and check the label.",
    "https://www.foodallergy.org/media/2282/download"),
  rule(["Sesame seeds", "Toasted sesame seeds", "White sesame seeds", "sesame seeds (1 teaspoon, toasted)"],
    "Toasted sunflower seeds", "Use for texture or grind into the spice mixture. The flavor will differ.", seedGarnish),
  rule(["Cashew nuts", "Cashews", "almonds, sliced", "almonds, slivered", "walnuts, coarsely chopped"],
    "Plain pumpkin seeds", "Use as a crunchy garnish or stir-in.", seedGarnish,
    ["india-coconut-rice", "india-pongal-recipe-venn-pongal", "india-vegetable-pulao", "india-bisi-bele-bath",
      "myplate-brown-rice-pilaf", "myplate-sunshine-rice", "myplate-summer-salad"]),
  rule(["Cashews"], "Sunflower seed paste", "Blend plain sunflower seeds into a paste for the creamy base.",
    "https://sinfullyspicy.com/methi-matar-malai/", ["india-methi-matar-malai"]),
  rule(["Cashews"], "Cooked chickpeas", "Use a tested chickpea masala as the dish alternative.",
    "https://www.vegrecipesofindia.com/chana-masala-recipe/", ["india-kaju-curry"]),
  rule(["carrots, raisins, and/or walnuts (optional)"], "Plain grated carrots or raisins",
    "Choose the original recipe's carrot or raisin option and leave out the walnuts.",
    "https://myplate.food/recipes/basic-muffins"),
  rule(["cooked meat, cut into 1-inch cubes (use chicken, bacon, shrimp, or smoked pork)"],
    "Plain cooked chicken", "Choose the chicken option listed for this dish.", "https://myplate.food/recipes/jollof-rice"),
  rule(["(14 ounces) firm or extra firm tofu, water packed", "tofu (14 ounces)", "firm tofu", "tofu"],
    "Chickpea-flour tofu", "Follow a soy-free chickpea tofu recipe. Texture and cooking time can differ.", chickpeaTofu),
  rule(["soy sauce or hot sauce (optional, to taste)", "soy sauce, low-sodium", "soy sauce",
    "low-sodium soy sauce", "soy sauce, reduced sodium", "soy sauce, reduced-sodium"],
    "Coconut aminos", "Choose a soy- and wheat-free product and adjust seasoning to taste.", fare),
];

export async function seedCatalogSubstitutions(driver: Driver) {
  const records = rules.map((item) => ({
    ...item,
    replacementId: `catalog-swap-${item.replacement.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/-$/, "")}`,
  }));
  const candidates = [...new Map(records.map((item) => [item.replacementId, {
    id: item.replacementId,
    name: item.replacement,
    allergens: item.allergens,
  }])).values()];

  const session = driver.session();
  try {
    return await session.executeWrite(async (transaction) => {
      await transaction.run(`
        UNWIND $candidates AS item
        MERGE (replacement:Ingredient {id: item.id})
        SET replacement.name = item.name
      `, { candidates });

      const triggers = candidates.flatMap(({ id, allergens }) =>
        allergens.map((allergen) => ({ id, allergen })),
      );
      await transaction.run(`
        UNWIND $triggers AS item
        MATCH (replacement:Ingredient {id: item.id}), (allergen:Allergen {id: item.allergen})
        MERGE (replacement)-[:TRIGGERS]->(allergen)
      `, { triggers });

      return transaction.run(`
        UNWIND $rules AS item
        MATCH (recipe:Recipe)-[used:CONTAINS]->(original:Ingredient)
        WHERE toLower(coalesce(used.displayName, original.name)) IN item.names
          AND (size(item.recipeIds) = 0 OR recipe.id IN item.recipeIds)
          AND EXISTS { MATCH (original)-[:TRIGGERS]->(:Allergen) }
        WITH DISTINCT recipe, original, item
        MATCH (replacement:Ingredient {id: item.replacementId})
        MERGE (replacement)-[replacementFor:CAN_REPLACE {recipeId: recipe.id}]->(original)
        SET replacementFor.notes = item.notes, replacementFor.sourceUrl = item.sourceUrl
        RETURN count(replacementFor) AS links
      `, { rules: records });
    });
  } finally {
    await session.close();
  }
}
