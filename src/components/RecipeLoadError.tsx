"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTransition } from "react";

export default function RecipeLoadError({ title, backHref }: { title: string; backHref?: string }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  return (
    <main id="main-content" tabIndex={-1} className="site-frame error-page">
      {backHref && <Link href={backHref} className="back-link"><ArrowLeft size={17} aria-hidden="true" /> Recipe Network</Link>}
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
