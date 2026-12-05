import type { ReactNode } from "react";

export function RecipeLoadingStatus({ children }: { children: ReactNode }) {
  return <p className="recipe-loading-status" role="status"><span aria-hidden="true" />{children}</p>;
}

export function RecipeSkeletons({ cards = false }: { cards?: boolean }) {
  return (
    <div className={cards ? "recipe-cards" : "recipe-skeletons"} aria-hidden="true">
      {Array.from({ length: cards ? 6 : 4 }, (_, item) => (
        <div key={item} className={cards ? "recipe-skeleton recipe-card-skeleton" : "recipe-skeleton"}><span /><span /><span /></div>
      ))}
    </div>
  );
}
