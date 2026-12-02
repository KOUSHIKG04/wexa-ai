"use client";

import {
  ArrowUpRight,
  Clock3,
  Search,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { applyProfile, profileQuery } from "@/lib/recipe-profile";
import { ALLERGENS, type RecipeEntry, type RecipeSummary } from "@/lib/types";

const pageSize = 12;

interface RecipeExplorerProps {
  recipes: RecipeEntry[];
  initialAllergens: string[];
}

export default function RecipeExplorer({ recipes, initialAllergens }: RecipeExplorerProps) {
  const [selectedAllergens, setSelectedAllergens] = useState(initialAllergens);
  const [search, setSearch] = useState("");
  const [visibleLimit, setVisibleLimit] = useState(pageSize);

  const visibleRecipes = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();
    const matches = normalizedSearch
      ? recipes.filter((recipe) => [recipe.name, recipe.description, recipe.cuisine].some((value) => value.toLowerCase().includes(normalizedSearch)))
      : recipes;
    return applyProfile(matches, selectedAllergens);
  }, [recipes, search, selectedAllergens]);

  function toggleAllergen(allergen: string) {
    setSelectedAllergens((current) => current.includes(allergen)
      ? current.filter((item) => item !== allergen)
      : [...current, allergen]);
    setVisibleLimit(pageSize);
  }

  function updateSearch(value: string) {
    setSearch(value);
    setVisibleLimit(pageSize);
  }

  const hasProfile = selectedAllergens.length > 0;
  const visibleConflictCount = visibleRecipes.filter((recipe) => recipe.hasConflict).length;

  return (
    <main id="main-content" tabIndex={-1} className="site-frame network-page">
      <header className="page-heading">
        <h1>Recipe Network</h1>
        <p>Choose the allergens you avoid and compare them against every recipe.</p>
      </header>

      <div className="network-layout">
        <aside className="profile-panel" aria-labelledby="profile-title">
          <div className="profile-heading">
            <h2 id="profile-title"><ShieldCheck size={19} aria-hidden="true" /> Allergen profile</h2>
            {hasProfile && <button type="button" className="text-button" onClick={() => { setSelectedAllergens([]); setVisibleLimit(pageSize); }}>Clear</button>}
          </div>
          <p>Check everything you want to avoid.</p>
          <div className="allergen-options" role="group" aria-labelledby="profile-title">
            {ALLERGENS.map((allergen) => (
              <label key={allergen} className="allergen-option">
                <input
                  type="checkbox"
                  checked={selectedAllergens.includes(allergen)}
                  onChange={() => toggleAllergen(allergen)}
                />
                {allergen}
              </label>
            ))}
          </div>
          <p className="profile-count">{selectedAllergens.length} selected</p>
        </aside>

        <section className="recipe-results" aria-labelledby="results-title">
          <div className="results-toolbar">
            <h2 id="results-title">Recipes</h2>
            <div className="search-field">
              <Search size={18} aria-hidden="true" />
              <input
                type="search"
                aria-label="Search recipes"
                placeholder="Search recipes or cuisines"
                value={search}
                onChange={(event) => updateSearch(event.target.value)}
              />
            </div>
          </div>

          <div className="results-summary" role="status">
            <span>{visibleRecipes.length} {visibleRecipes.length === 1 ? "recipe" : "recipes"}</span>
            {hasProfile && (
              <>
                <span className="comparison-total is-clear"><ShieldCheck size={14} aria-hidden="true" /> {visibleRecipes.length - visibleConflictCount} with no recorded match</span>
                <span className="comparison-total is-conflict"><ShieldAlert size={14} aria-hidden="true" /> {visibleConflictCount} {visibleConflictCount === 1 ? "match" : "matches"}</span>
              </>
            )}
          </div>

          <div className="recipe-list">
            {visibleRecipes.length === 0 && (
              <div className="state-panel">
                <h3>{search.trim() ? "No recipes match that search" : "No recipes are available"}</h3>
                {search.trim() && (
                  <>
                    <p>Try a different recipe name or cuisine.</p>
                    <button type="button" onClick={() => updateSearch("")} className="action-button">Clear search</button>
                  </>
                )}
              </div>
            )}

            {visibleRecipes.length > 0 && (
              <ul className="recipe-rows">
                {visibleRecipes.slice(0, visibleLimit).map((recipe) => (
                  <RecipeRow
                    key={recipe.id}
                    recipe={recipe}
                    href={`/recipes/${encodeURIComponent(recipe.id)}${profileQuery(selectedAllergens)}`}
                    hasProfile={hasProfile}
                  />
                ))}
              </ul>
            )}
          </div>
          {visibleLimit < visibleRecipes.length && (
            <button type="button" className="action-button more-recipes" onClick={() => setVisibleLimit((limit) => limit + pageSize)}>
              Show more recipes ({visibleLimit} of {visibleRecipes.length})
            </button>
          )}
        </section>
      </div>
    </main>
  );
}

function RecipeRow({
  recipe,
  href,
  hasProfile,
}: {
  recipe: RecipeSummary;
  href: string;
  hasProfile: boolean;
}) {
  return (
    <li>
      <Link href={href} className="recipe-row">
        <div className="row-title">
          <h3>{recipe.name}</h3>
          <p>{recipe.description}</p>
        </div>
        {hasProfile && (
          <div className="row-status">
            <span className={recipe.hasConflict ? "status-label is-conflict" : "status-label is-clear"}>
              {recipe.hasConflict ? <ShieldAlert size={15} aria-hidden="true" /> : <ShieldCheck size={15} aria-hidden="true" />}
              {recipe.hasConflict ? "Allergen match" : "No recorded match"}
            </span>
            {recipe.hasConflict && <small>{recipe.matchedAllergens.join(", ")}</small>}
          </div>
        )}
        <div className="row-meta">
          <span>{[recipe.cuisine, recipe.difficulty].filter(Boolean).join(" · ")}</span>
          {recipe.prepMinutes != null && <span><Clock3 size={13} aria-hidden="true" /> {recipe.prepMinutes} min</span>}
        </div>
        <ArrowUpRight className="row-arrow" size={18} aria-hidden="true" />
      </Link>
    </li>
  );
}
