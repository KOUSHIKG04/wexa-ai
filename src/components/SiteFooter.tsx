import { ArrowUpRight, Leaf } from "lucide-react";
import Link from "next/link";

export default function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="site-frame footer-inner">
        <div>
          <Link href="/" className="wordmark" aria-label="SafePlate home">
            <Leaf size={19} aria-hidden="true" /> SafePlate
          </Link>
          <p>Compare recipes, check ingredients, and explore substitutions.</p>
        </div>
        <nav aria-label="Footer navigation">
          <Link href="/recipes">Recipe Network</Link>
          <Link href="/#how-it-works">How it works</Link>
          <a href="https://github.com/KOUSHIKG04/wexa-ai">GitHub <ArrowUpRight size={14} aria-hidden="true" /></a>
        </nav>
        <p className="footer-note">Allergen results reflect recorded ingredients and listed alternatives. Check product labels and possible cross-contact.</p>
      </div>
    </footer>
  );
}
