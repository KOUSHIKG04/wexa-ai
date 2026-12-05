"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import BrandLink from "./BrandLink";

export default function SiteFooter() {
  const pathname = usePathname();
  if (pathname === "/recipes") return null;

  return (
    <footer className="site-footer">
      <div className="site-frame footer-inner">
        <div>
          <BrandLink />
          <p>Check allergens in Indian recipes.</p>
        </div>
        <nav aria-label="Footer navigation">
          <Link href="/recipes">Recipe Network</Link>
          <Link href="/#how-it-works">How it works</Link>
          <a href="https://github.com/KOUSHIKG04/wexa-ai">GitHub</a>
        </nav>
      </div>
      <div className="site-frame footer-display" aria-hidden="true">
        <span>SafePlate</span>
      </div>
    </footer>
  );
}
