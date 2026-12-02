"use client";

import {
  ArrowUpRight,
  Clock3,
  Search,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
import Link from "next/link";
import { Fragment, useMemo, useRef, useState, type MouseEvent } from "react";
import { Card } from "@/components/ui/card";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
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
  const [requestedPage, setPage] = useState(1);
  const resultsHeading = useRef<HTMLHeadingElement>(null);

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
    setPage(1);
  }

  function updateSearch(value: string) {
    setSearch(value);
    setPage(1);
  }

  const pageCount = Math.ceil(visibleRecipes.length / pageSize);
  const page = Math.min(requestedPage, Math.max(1, pageCount));
  const pageStart = (page - 1) * pageSize;
  const pageEnd = Math.min(pageStart + pageSize, visibleRecipes.length);

  function changePage(nextPage: number) {
    if (nextPage === page || nextPage < 1 || nextPage > pageCount) return;
    setPage(nextPage);
    resultsHeading.current?.focus({ preventScroll: true });
    resultsHeading.current?.scrollIntoView({ block: "start" });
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
            {hasProfile && <button type="button" className="text-button" onClick={() => { setSelectedAllergens([]); setPage(1); }}>Clear</button>}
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
            <h2 id="results-title" ref={resultsHeading} tabIndex={-1}>Recipes</h2>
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

          <div>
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
              <ul className="recipe-cards" role="list">
                {visibleRecipes.slice(pageStart, pageEnd).map((recipe) => (
                  <RecipeCard
                    key={recipe.id}
                    recipe={recipe}
                    href={`/recipes/${encodeURIComponent(recipe.id)}${profileQuery(selectedAllergens)}`}
                    hasProfile={hasProfile}
                  />
                ))}
              </ul>
            )}
          </div>
          {pageCount > 1 && (
            <div className="recipe-pagination">
              <p className="recipe-page-range" role="status">
                {pageStart + 1}–{pageEnd} of {visibleRecipes.length} recipes
              </p>
              <RecipePagination page={page} pages={pageCount} onPage={changePage} />
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

function RecipeCard({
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
      <Link href={href} className="recipe-card-link" aria-label={`View recipe: ${recipe.name}`}>
        <Card className="recipe-card">
          <div className="recipe-card-meta">
            <span>{recipe.cuisine}</span>
            {recipe.difficulty && <span>{recipe.difficulty}</span>}
            {recipe.prepMinutes != null && <span><Clock3 size={13} aria-hidden="true" /> {recipe.prepMinutes} min</span>}
          </div>
          <h3>{recipe.name}</h3>
          {hasProfile && (
            <div className="recipe-card-status">
              <span className={recipe.hasConflict ? "status-label is-conflict" : "status-label is-clear"}>
                {recipe.hasConflict ? <ShieldAlert size={15} aria-hidden="true" /> : <ShieldCheck size={15} aria-hidden="true" />}
                {recipe.hasConflict ? "Allergen match" : "No recorded match"}
              </span>
              {recipe.hasConflict && <small>{recipe.matchedAllergens.join(", ")}</small>}
            </div>
          )}
          <p>{recipe.description}</p>
          <div className="recipe-card-action">
            View recipe <ArrowUpRight size={16} aria-hidden="true" />
          </div>
        </Card>
      </Link>
    </li>
  );
}

function RecipePagination({ page, pages, onPage }: {
  page: number;
  pages: number;
  onPage: (page: number) => void;
}) {
  const firstNearby = Math.min(Math.max(1, page - 1), pages - 2);
  const nearby = Array.from({ length: Math.min(3, pages) }, (_, index) => Math.max(1, firstNearby) + index);
  const links = [...new Set([1, ...nearby, pages])];
  const handlePage = (target: number) => (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    onPage(target);
  };

  return (
    <Pagination aria-label="Recipe pages">
      <PaginationContent>
        <PaginationItem>
          <PaginationPrevious
            href={page > 1 ? "#results-title" : undefined}
            aria-disabled={page === 1 || undefined}
            tabIndex={page === 1 ? -1 : undefined}
            onClick={page > 1 ? handlePage(page - 1) : undefined}
          />
        </PaginationItem>
        {links.map((target, index) => (
          <Fragment key={target}>
            {index > 0 && target - links[index - 1] > 1 && (
              <PaginationItem data-wide><PaginationEllipsis /></PaginationItem>
            )}
            <PaginationItem data-wide={!nearby.includes(target) || undefined}>
              <PaginationLink
                href="#results-title"
                aria-label={`Page ${target}`}
                isActive={target === page}
                onClick={handlePage(target)}
              >
                {target}
              </PaginationLink>
            </PaginationItem>
          </Fragment>
        ))}
        <PaginationItem>
          <PaginationNext
            href={page < pages ? "#results-title" : undefined}
            aria-disabled={page === pages || undefined}
            tabIndex={page === pages ? -1 : undefined}
            onClick={page < pages ? handlePage(page + 1) : undefined}
          />
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  );
}
