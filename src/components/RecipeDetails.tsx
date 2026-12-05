import { AlertTriangle, Network, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { profileQuery, type RecipeCollection } from "@/lib/recipe-profile";
import type { RecipeDetailsResponse, Substitute } from "@/lib/types";

export default function RecipeDetails({ data, excludedAllergens, collection }: {
  data: RecipeDetailsResponse;
  excludedAllergens: string[];
  collection: RecipeCollection;
}) {
  const backHref = `/recipes${profileQuery(excludedAllergens, collection)}`;
  const { recipe, substitutions } = data;
  const excluded = new Set(excludedAllergens);
  const ingredients = recipe.ingredients.map((ingredient) => ({
    ...ingredient,
    matches: ingredient.allergens.filter((allergen) => excluded.has(allergen)),
  }));
  const matched = ingredients.filter(({ matches }) => matches.length);
  const groups = new Map<string, { allergens: Set<string>; options: Map<string, Substitute> }>();

  for (const item of substitutions) {
    const group = groups.get(item.unsafeIngredient) ?? { allergens: new Set<string>(), options: new Map<string, Substitute>() };
    group.allergens.add(item.allergen);
    const current = group.options.get(item.replacement);
    if (!current || item.hops < current.hops) group.options.set(item.replacement, item);
    groups.set(item.unsafeIngredient, group);
  }

  const withoutSwaps = [...new Set(matched.map(({ name }) => name))].filter((name) => !groups.has(name));
  const candidateCount = [...groups.values()].reduce((count, group) => count + group.options.size, 0);
  const hasProfile = excluded.size > 0;
  const hasMatches = matched.length > 0;
  const ProfileIcon = hasMatches ? AlertTriangle : hasProfile ? ShieldCheck : Network;

  return (
    <main id="main-content" tabIndex={-1} className="site-frame details-page recipe-dossier">
      <div className="recipe-detail-overview">
        <header className="recipe-masthead">
          <div className="recipe-intro">
            <h1>{recipe.name}</h1>
            <p>{recipe.description}</p>
            {recipe.sourceUrl && (
              <a href={recipe.sourceUrl} className="inline-link">
                {recipe.cuisine === "MyPlate Kitchen" ? "Directions on MyPlate Kitchen" : "Read the recipe reference"}
              </a>
            )}
          </div>
          <dl className="recipe-facts">
            <div><dt>Cuisine or region</dt><dd>{recipe.region ?? recipe.cuisine}</dd></div>
            {recipe.prepMinutes != null && <div><dt>Prep time</dt><dd>{recipe.prepMinutes} min</dd></div>}
            {recipe.difficulty && <div><dt>Difficulty</dt><dd>{recipe.difficulty}</dd></div>}
          </dl>
        </header>

        <section className="recipe-check" data-result={hasMatches ? "match" : hasProfile ? "clear" : "none"} aria-labelledby="verdict-title">
          <div className="recipe-check-status">
            <ProfileIcon size={16} aria-hidden="true" />
            <h2 id="verdict-title">{hasMatches
              ? `${matched.length} matching ${matched.length === 1 ? "ingredient" : "ingredients"}`
              : hasProfile ? "No recorded match" : "No allergens selected"}</h2>
          </div>
          <div className="recipe-check-copy">
            {hasMatches && <p className="recipe-check-matches">{[...new Set(matched.map(({ name }) => name))].join(", ")}</p>}
            <p>{hasProfile ? `Avoiding ${excludedAllergens.join(", ")}.` : "Choose allergens to check this recipe for matches."}</p>
          </div>
          <div className="recipe-check-actions">
            {candidateCount > 0 && <a href="#substitutions-title" className="inline-link">View substitutions</a>}
            <Link href={backHref} className="inline-link">
              {hasProfile ? "Edit profile" : "Choose allergens"}
            </Link>
          </div>
        </section>
      </div>

      <section className="recipe-ingredient-section" aria-labelledby="ingredients-title">
        <div className="recipe-section-heading">
          <h2 id="ingredients-title">Ingredients</h2>
          <span>{ingredients.length} {ingredients.length === 1 ? "item" : "items"}</span>
        </div>
        <ul className="recipe-ingredient-grid" role="list">
          {ingredients.map(({ id, name, quantity, unit, optional, matches, allergens }, position) => {
            const otherAllergens = allergens.filter((allergen) => !excluded.has(allergen));
            return (
              <li key={`${id}-${position}`} className="recipe-ingredient-tile" data-match={matches.length ? "" : undefined}>
                <div className="recipe-ingredient-title">
                  <h3>{name}</h3>
                  {(quantity || unit) && <span className="recipe-ingredient-amount">{[quantity, unit].filter(Boolean).join(" ")}</span>}
                </div>
                {optional && <p className="recipe-ingredient-optional">Optional</p>}
                {(matches.length > 0 || otherAllergens.length > 0) && (
                  <div className="recipe-ingredient-allergens">
                    {matches.length > 0 && (
                      <p className="recipe-ingredient-match"><AlertTriangle size={14} aria-hidden="true" /> Matches {matches.join(", ")}</p>
                    )}
                    {otherAllergens.length > 0 && <p>{matches.length ? "Also linked to" : "Linked to"} {otherAllergens.join(", ")}</p>}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      </section>

      {(recipe.cookingSteps.length > 0 || recipe.sourceUrl) && (
        <section aria-labelledby="cooking-title">
          <div className="recipe-section-heading">
            <h2 id="cooking-title">How to make it</h2>
          </div>
          {recipe.cookingSteps.length > 0 ? (
            <>
              {hasMatches && (
                <p className="recipe-swap-reminder">
                  These steps use the listed ingredients. <a href="#substitutions-title" className="inline-link">Review allergen matches and substitutions</a> before cooking.
                </p>
              )}
              <ol className="recipe-cooking-steps" role="list">
                {recipe.cookingSteps.map((step, index) => <li key={index}>{step}</li>)}
              </ol>
            </>
          ) : recipe.sourceUrl && (
            <p className="recipe-swap-empty">
              <a href={recipe.sourceUrl} className="inline-link">Read the cooking directions at the recipe source</a>
            </p>
          )}
        </section>
      )}

      <section className="recipe-swap-section" aria-labelledby="substitutions-title">
        <div className="recipe-section-heading">
          <h2 id="substitutions-title" tabIndex={-1}>Substitutions</h2>
          {hasMatches && <span>{candidateCount} {candidateCount === 1 ? "candidate" : "candidates"}</span>}
        </div>
        {!hasProfile && <p className="recipe-swap-empty">Choose allergens to look up possible replacements for matching ingredients.</p>}
        {hasProfile && !hasMatches && <p className="recipe-swap-empty">No matching ingredients were recorded for the selected allergens.</p>}
        {withoutSwaps.length > 0 && <p className="recipe-swap-empty">No substitution is recorded for {withoutSwaps.join(", ")}.</p>}
        {candidateCount > 0 && (
          <>
            <p className="recipe-swap-reminder">Check product labels and cross-contact before using a substitution.</p>
            <div className="recipe-swap-groups">
              {[...groups].map(([ingredient, { allergens, options }]) => (
                <article className="recipe-swap-group" key={ingredient}>
                  <header>
                    <h3>{ingredient}</h3>
                    <p>Matches {[...allergens].join(", ")}</p>
                  </header>
                  <ul className="recipe-swap-options" role="list">
                    {[...options.values()].map(({ replacement, hops, notes, sourceUrl }) => (
                      <li key={replacement}>
                        <div className="recipe-swap-option-title">
                          <strong>{replacement}</strong>
                          <span>{hops === 1 ? "Direct swap" : "Indirect swap"}</span>
                        </div>
                        {notes && <p>{notes}</p>}
                        {sourceUrl && <a className="inline-link" href={sourceUrl}>Substitution reference</a>}
                      </li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          </>
        )}
      </section>
    </main>
  );
}
