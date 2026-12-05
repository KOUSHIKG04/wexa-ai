import { RecipeLoadingStatus, RecipeSkeletons } from "@/components/RecipeLoading";

export default function LoadingRecipeNetwork() {
  return (
    <main id="main-content" tabIndex={-1} className="site-frame network-page" aria-busy="true">
      <header className="network-heading">
        <h1>Recipe Network</h1>
        <p>Compare recipes against the allergens you avoid.</p>
      </header>
      <div className="network-toolbar network-loading-toolbar" aria-hidden="true">
        <span />
        <span className="network-loading-tabs" />
      </div>
      <div className="network-profile network-loading-profile" aria-hidden="true">
        <span />
        <span />
      </div>
      <div className="network-results-heading">
        <RecipeLoadingStatus>Loading recipes…</RecipeLoadingStatus>
      </div>
      <RecipeSkeletons cards />
    </main>
  );
}
