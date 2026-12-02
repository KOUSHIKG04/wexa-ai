import { RecipeLoadingStatus, RecipeSkeletons } from "@/components/RecipeLoading";

export default function LoadingRecipeNetwork() {
  return (
    <main id="main-content" tabIndex={-1} className="site-frame network-page" aria-busy="true">
      <header className="page-heading"><h1>Recipe Network</h1></header>
      <RecipeLoadingStatus>Loading recipes…</RecipeLoadingStatus>
      <RecipeSkeletons cards />
    </main>
  );
}
