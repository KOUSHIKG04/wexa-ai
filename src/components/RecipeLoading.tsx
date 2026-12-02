import type { ReactNode } from "react";

export function RecipeLoadingStatus({ children }: { children: ReactNode }) {
  return <p className="recipe-loading-status" role="status"><span aria-hidden="true" />{children}</p>;
}

export function RecipeSkeletons() {
  return (
    <div className="recipe-skeletons" aria-hidden="true">
      {[1, 2, 3, 4].map((item) => (
        <div key={item} className="recipe-skeleton"><span /><span /><span /></div>
      ))}
    </div>
  );
}
