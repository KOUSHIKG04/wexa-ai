"use client";

import {
  Clock3,
  Search,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
import Link from "next/link";
import { Fragment, useMemo, useRef, useState, type MouseEvent } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
import { applyProfile, getRecipeCollection, profileQuery, recipeCollections, type RecipeCollection } from "@/lib/recipe-profile";
import { ALLERGENS, type RecipeEntry, type RecipeSummary } from "@/lib/types";

const pageSize = 12;

interface RecipeExplorerProps {
  recipes: RecipeEntry[];
  initialAllergens: string[];
  initialCollection: RecipeCollection;
}

export default function RecipeExplorer({ recipes, initialAllergens, initialCollection }: RecipeExplorerProps) {
  const [selectedAllergens, setSelectedAllergens] = useState(initialAllergens);
  const [collection, setCollection] = useState(initialCollection);
  const [search, setSearch] = useState("");
  const [requestedPage, setPage] = useState(1);
  const resultsHeading = useRef<HTMLHeadingElement>(null);

  const visibleRecipes = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();
    const collectionRecipes = recipes.filter((recipe) =>
      getRecipeCollection(recipe) === collection,
    );
    const matches = normalizedSearch
      ? collectionRecipes.filter((recipe) => [recipe.name, recipe.description, recipe.cuisine, recipe.region].some((value) => value?.toLowerCase().includes(normalizedSearch)))
      : collectionRecipes;
    return applyProfile(matches, selectedAllergens);
  }, [recipes, collection, search, selectedAllergens]);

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
      <header className="network-heading">
        <h1>Recipe Network</h1>
        <p>Compare recipes against the allergens you avoid.</p>
      </header>

      <Tabs
        className="recipe-results gap-0"
        value={collection}
        onValueChange={(value) => {
          if (value === "india" || value === "western" || value === "other") {
            setCollection(value);
            setPage(1);
          }
        }}
      >
        <div className="network-toolbar">
          <div className="search-field">
            <Search size={18} aria-hidden="true" />
            <input
              type="search"
              aria-label="Search recipes"
              placeholder="Search dishes or regions"
              value={search}
              onChange={(event) => updateSearch(event.target.value)}
            />
          </div>
          <TabsList aria-label="Recipe collections">
            {recipeCollections.map(({ value, label }) => (
              <TabsTrigger key={value} value={value}>{label}</TabsTrigger>
            ))}
          </TabsList>
        </div>

        <section className="network-profile" aria-labelledby="profile-title">
          <h2 id="profile-title"><ShieldCheck size={18} aria-hidden="true" /> Allergen profile</h2>
          <div className="allergen-options" role="group" aria-label="Allergens to avoid">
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
        </section>

        <TabsContent value={collection} className="text-base">
          <div className="network-results-heading">
            <h2 id="results-title" ref={resultsHeading} tabIndex={-1}>Recipes</h2>
            <div className="results-summary" role="status">
              <span>{visibleRecipes.length} {visibleRecipes.length === 1 ? "recipe" : "recipes"}</span>
              {hasProfile && (
                <>
                  <span className="comparison-total is-clear"><ShieldCheck size={14} aria-hidden="true" /> {visibleRecipes.length - visibleConflictCount} with no recorded match</span>
                  <span className="comparison-total is-conflict"><ShieldAlert size={14} aria-hidden="true" /> {visibleConflictCount} {visibleConflictCount === 1 ? "match" : "matches"}</span>
                </>
              )}
            </div>

          </div>

          <div>
            {visibleRecipes.length === 0 && (
              <div className="state-panel">
                <h3>{search.trim() ? "No recipes match that search" : "No recipes are available"}</h3>
                {search.trim() && (
                  <>
                    <p>Try a different dish or region.</p>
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
                    href={`/recipes/${encodeURIComponent(recipe.id)}${profileQuery(selectedAllergens, collection)}`}
                    hasProfile={hasProfile}
                  />
                ))}
              </ul>
            )}
          </div>
          {pageCount > 1 && (
            <div className="recipe-pagination">
              <p className="recipe-page-range" role="status">
                {pageStart + 1} to {pageEnd} of {visibleRecipes.length} recipes
              </p>
              <RecipePagination page={page} pages={pageCount} onPage={changePage} />
            </div>
          )}
        </TabsContent>
      </Tabs>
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
          {(recipe.difficulty || recipe.prepMinutes != null) && (
            <div className="recipe-card-meta">
              {recipe.difficulty && <span>{recipe.difficulty}</span>}
              {recipe.prepMinutes != null && <span><Clock3 size={13} aria-hidden="true" /> {recipe.prepMinutes} min</span>}
            </div>
          )}
          <div className="recipe-card-footer">
            <span>{recipe.region ?? recipe.cuisine}</span>
            <span className="recipe-card-action">View recipe</span>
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
