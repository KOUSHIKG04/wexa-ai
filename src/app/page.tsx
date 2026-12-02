import { ArrowDown, ArrowRight, ArrowUpRight, Check, ShieldAlert } from "lucide-react";
import Link from "next/link";
import localFont from "next/font/local";
import HowItWorks from "@/components/HowItWorks";

const instrumentSerif = localFont({
  src: [
    { path: "./fonts/instrument-serif-regular.ttf", weight: "400", style: "normal" },
    { path: "./fonts/instrument-serif-italic.ttf", weight: "400", style: "italic" },
  ],
  display: "swap",
});

export default function HomePage() {
  return (
    <main id="main-content" tabIndex={-1} className="home-page">
      <section className="site-frame home-hero">
        <div className="hero-copy">
          <h1 className={instrumentSerif.className}>Know what’s<br className="hero-break" /> on your <em>plate.</em></h1>
          <p>Compare recipes against the allergens you avoid. See which ingredients match and find substitutions in the recipe network.</p>
          <Link href="/recipes" className="action-button">
            Explore Recipe Network <ArrowRight size={17} aria-hidden="true" />
          </Link>
        </div>

        <figure className="example-sheet">
          <figcaption>
            <span>Example comparison</span>
            <span className="example-filter"><Check size={14} aria-hidden="true" /> Avoiding dairy</span>
          </figcaption>
          <div className="example-comparison">
            <div className="example-recipe">
              <span>Tomato Parmesan Pasta</span>
              <span className="example-conflict"><ShieldAlert size={15} aria-hidden="true" /> Dairy match</span>
            </div>
            <div className="example-trace">
              <span>Parmesan</span>
              <span><ArrowDown size={13} aria-hidden="true" /> Suggested swap</span>
              <strong>Nutritional Yeast</strong>
            </div>
            <div className="example-recipe">
              <span>Black Bean Tacos</span>
              <span className="example-clear"><Check size={15} aria-hidden="true" /> No recorded match</span>
            </div>
          </div>
          <Link href="/recipes?allergen=Dairy" className="example-link">
            Compare recipes with dairy selected <ArrowUpRight size={16} aria-hidden="true" />
          </Link>
        </figure>
      </section>

      <HowItWorks />
    </main>
  );
}
