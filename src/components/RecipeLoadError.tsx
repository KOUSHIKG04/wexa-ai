"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { cn } from "@/lib/utils";

export default function RecipeLoadError({ title, className }: { title: string; className?: string }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  return (
    <main id="main-content" tabIndex={-1} className={cn("site-frame error-page", className)}>
      <section className="state-panel" aria-busy={pending}>
        <h1>{title}</h1>
        <p>The recipe database is temporarily unavailable.</p>
        <button type="button" className="action-button" disabled={pending} onClick={() => startTransition(() => router.refresh())}>
          {pending ? "Trying again…" : "Try again"}
        </button>
      </section>
    </main>
  );
}
