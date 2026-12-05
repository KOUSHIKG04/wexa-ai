"use client";

import { ArrowLeft, ChevronRight, House } from "lucide-react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { parseAllergens, parseRecipeCollection, profileQuery } from "@/lib/recipe-profile";
import BrandLink from "./BrandLink";

function RecipeNetworkBackLink() {
  const search = useSearchParams();
  const query = profileQuery(
    parseAllergens(search.getAll("allergen")),
    parseRecipeCollection(search.get("collection") ?? undefined),
  );

  return (
    <Link
      href={`/recipes${query}`}
      className="header-back-link"
      aria-label="Back to Recipe Network"
      title="Back to Recipe Network"
    >
      <ArrowLeft size={16} aria-hidden="true" />
    </Link>
  );
}

export default function SiteHeader() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const isHome = pathname === "/";
  const isRecipeDetail = /^\/recipes\/[^/]+\/?$/.test(pathname);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 0);
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <header className="site-header" data-scrolled={scrolled || undefined} data-home={isHome || undefined}>
      <a className="skip-link" href="#main-content">Skip to content</a>
      <div className="site-frame header-inner">
        <div className="header-brand">
          {isRecipeDetail && (
            <Suspense>
              <RecipeNetworkBackLink />
            </Suspense>
          )}
          {(pathname === "/recipes" || pathname === "/recipes/") && (
            <Link href="/" className="header-back-link" aria-label="Back to home" title="Back to home">
              <ArrowLeft size={16} aria-hidden="true" />
            </Link>
          )}
          <BrandLink />
        </div>
        <nav className="site-nav" aria-label="Primary navigation">
          <Link
            href={isHome ? "/recipes" : "/"}
            className={isHome ? "button-raised button-raised-muted" : "site-nav-home"}
            data-network-link={isHome || undefined}
          >
            {!isHome && <House size={14} aria-hidden="true" />}
            {isHome ? "Recipe Network" : "Home"}
            {isHome && <ChevronRight size={14} aria-hidden="true" />}
          </Link>
        </nav>
      </div>
    </header>
  );
}
