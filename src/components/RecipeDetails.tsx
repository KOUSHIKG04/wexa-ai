import { AlertTriangle, ArrowLeft, ArrowRight, ArrowUpRight, Clock3, Network, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { profileQuery } from "@/lib/recipe-profile";
import type { RecipeDetailsResponse } from "@/lib/types";

export default function RecipeDetails({ data, excludedAllergens }: {
  data: RecipeDetailsResponse;
  excludedAllergens: string[];
}) {
  const backHref = `/recipes${profileQuery(excludedAllergens)}`;

  const { recipe, substitutions } = data;
  const matchedIngredients = recipe.ingredients.filter((ingredient) =>
    ingredient.allergens.some((allergen) => excludedAllergens.includes(allergen)),
  );
  const hasProfile = excludedAllergens.length > 0;
  const hasMatches = matchedIngredients.length > 0;
  const ProfileIcon = hasMatches ? AlertTriangle : hasProfile ? ShieldCheck : Network;

  return (
    <main id="main-content" tabIndex={-1} className="site-frame details-page">
      <Link href={backHref} className="back-link"><ArrowLeft size={17} aria-hidden="true" /> Recipe Network</Link>

      <header className="detail-heading">
        <div>
          <h1>{recipe.name}</h1>
          <p className="detail-meta">
            <span>{recipe.cuisine}</span>
            {recipe.prepMinutes != null && <span><Clock3 size={15} aria-hidden="true" /> {recipe.prepMinutes} minutes</span>}
            {recipe.difficulty && <span>{recipe.difficulty}</span>}
          </p>
          <p className="detail-description">{recipe.description}</p>
          {recipe.sourceUrl && (
            <a href={recipe.sourceUrl} className="inline-link">Directions on MyPlate Kitchen <ArrowUpRight size={14} aria-hidden="true" /></a>
          )}
        </div>

        <section className="verdict-panel" data-result={hasMatches ? "match" : hasProfile ? "clear" : "none"} aria-labelledby="verdict-title">
          <div className="verdict-heading">
            <ProfileIcon size={21} aria-hidden="true" />
            <h2 id="verdict-title">{hasMatches
              ? `${matchedIngredients.length} matching ${matchedIngredients.length === 1 ? "ingredient" : "ingredients"}`
              : hasProfile ? "No recorded match" : "No allergens selected"}</h2>
          </div>
          {hasProfile ? (
            <>
              <p>Avoiding {excludedAllergens.join(", ")}.</p>
              {hasMatches && (
                <p className="matches">
                  {matchedIngredients.map((ingredient) => ingredient.name).join(", ")}
                </p>
              )}
            </>
          ) : <p>Choose allergens to check this recipe for matches.</p>}
          <Link href={backHref} className="inline-link">
            {hasProfile ? "Edit profile" : "Choose allergens"} <ArrowUpRight size={14} aria-hidden="true" />
          </Link>
        </section>
      </header>

      <div className="detail-columns">
        <section aria-labelledby="ingredients-title">
          <div className="section-heading">
            <h2 id="ingredients-title">Ingredients</h2>
            <span>{recipe.ingredients.length} items</span>
          </div>
          <ul className="ingredient-rows">
            {recipe.ingredients.map((ingredient, position) => {
              const matches = ingredient.allergens.filter((allergen) =>
                excludedAllergens.includes(allergen),
              );
              return (
                <li key={`${ingredient.id}-${position}`} data-match={matches.length > 0 ? "" : undefined}>
                  <div>
                    <span className="ingredient-name">{ingredient.name}</span>
                    {ingredient.optional && <span className="ingredient-optional">Optional</span>}
                    {ingredient.allergens.length > 0 && (
                      <span className={matches.length > 0 ? "ingredient-allergens is-conflict" : "ingredient-allergens"}>
                        {matches.length > 0 && <AlertTriangle size={13} aria-hidden="true" />}
                        {matches.length > 0
                          ? `Matches ${matches.join(", ")}`
                          : `Linked to ${ingredient.allergens.join(", ")}`}
                      </span>
                    )}
                    {matches.length > 0 && ingredient.allergens.some((allergen) => !matches.includes(allergen)) && (
                      <span className="ingredient-allergens">
                        Also linked to {ingredient.allergens.filter((allergen) => !matches.includes(allergen)).join(", ")}
                      </span>
                    )}
                  </div>
                  {(ingredient.quantity || ingredient.unit) && <span className="ingredient-quantity">{ingredient.quantity} {ingredient.unit}</span>}
                </li>
              );
            })}
          </ul>
        </section>

        <section aria-labelledby="substitutions-title">
          <div className="section-heading">
            <h2 id="substitutions-title">Substitutions</h2>
            {hasMatches && <span>{substitutions.length} {substitutions.length === 1 ? "candidate" : "candidates"}</span>}
          </div>

          {!hasProfile && (
            <div className="substitution-empty">
              <p>Choose allergens to look up possible replacements for matching ingredients.</p>
              <Link href={backHref} className="inline-link">Choose allergens <ArrowUpRight size={14} aria-hidden="true" /></Link>
            </div>
          )}

          {hasProfile && !hasMatches && (
            <div className="substitution-empty"><p>No matching ingredients were recorded for the selected allergens.</p></div>
          )}

          {hasMatches && substitutions.length === 0 && (
            <div className="substitution-empty"><p>The graph has no recorded substitutions for these matches.</p></div>
          )}

          {substitutions.length > 0 && (
            <ul className="substitution-rows">
              {substitutions.map((item) => (
                <li key={JSON.stringify([item.unsafeIngredient, item.allergen, item.replacement, item.hops])}>
                  <div className="substitution-meta">
                    <span>{item.allergen} match</span>
                    <span>{item.hops === 1 ? "1 hop · direct" : `${item.hops} hops · indirect`}</span>
                  </div>
                  <div className="substitution-path">
                    <span>{item.unsafeIngredient}</span>
                    <ArrowRight size={16} aria-hidden="true" />
                    <span className="sr-only">could be replaced by</span>
                    <strong>{item.replacement}</strong>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </main>
  );
}
