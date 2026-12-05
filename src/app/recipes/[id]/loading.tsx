import { RecipeLoadingStatus } from "@/components/RecipeLoading";

export default function LoadingRecipeDetails() {
  return (
    <main id="main-content" tabIndex={-1} className="site-frame details-page recipe-dossier" aria-busy="true">
      <RecipeLoadingStatus>Loading recipe details…</RecipeLoadingStatus>
      <div className="recipe-detail-overview" aria-hidden="true">
        <div className="recipe-masthead recipe-detail-placeholder"><span /><span /></div>
        <div className="recipe-check recipe-detail-placeholder"><span /></div>
      </div>
      <div className="recipe-ingredient-grid" aria-hidden="true">
        {Array.from({ length: 8 }, (_, index) => (
          <div key={index} className="recipe-ingredient-tile recipe-detail-placeholder"><span /><span /></div>
        ))}
      </div>
    </main>
  );
}
