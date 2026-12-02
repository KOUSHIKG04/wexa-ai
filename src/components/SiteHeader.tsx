"use client";

import { Leaf } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

export default function SiteHeader() {
  const pathname = usePathname();
  const inNetwork = pathname === "/recipes" || pathname.startsWith("/recipes/");

  return (
    <header className="site-header">
      <a className="skip-link" href="#main-content">Skip to content</a>
      <div className="site-frame header-inner">
        <Link href="/" className="wordmark" aria-label="SafePlate home">
          <span className="wordmark-icon"><Leaf size={17} aria-hidden="true" /></span>
          SafePlate
        </Link>
        <nav className="site-nav" aria-label="Primary navigation">
          <Link href="/" aria-current={pathname === "/" ? "page" : undefined}>Home</Link>
          <Link href="/recipes" aria-current={inNetwork ? (pathname === "/recipes" ? "page" : "location") : undefined}>
            Recipe Network
          </Link>
        </nav>
      </div>
    </header>
  );
}
