import { RecipeLoadingStatus, RecipeSkeletons } from "@/components/RecipeLoading";

export default function LoadingRecipeDetails() {
  return (
    <main id="main-content" tabIndex={-1} className="site-frame details-page" aria-busy="true">
      <RecipeLoadingStatus>Loading recipe details…</RecipeLoadingStatus>
      <div className="detail-skeleton" aria-hidden="true"><span /><span /><span /></div>
      <RecipeSkeletons />
    </main>
  );
}
