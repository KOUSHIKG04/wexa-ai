import Image from "next/image";
import HowItWorks from "@/components/HowItWorks";

export default function HomePage() {
  return (
    <main id="main-content" tabIndex={-1} className="home-page">
      <section className="home-hero" aria-labelledby="home-title">
        <svg aria-hidden="true" className="hero-tone-filter" width="0" height="0">
          <defs>
            <filter id="hero-leaf-tone" colorInterpolationFilters="sRGB">
              <feColorMatrix type="saturate" values="0" />
              <feComponentTransfer>
                <feFuncR type="table" tableValues=".063 .10 .23 .72 .90 .96 .97" />
                <feFuncG type="table" tableValues=".227 .30 .46 .80 .92 .97 .98" />
                <feFuncB type="table" tableValues=".173 .23 .34 .62 .81 .90 .95" />
              </feComponentTransfer>
            </filter>
          </defs>
        </svg>
        <div className="home-hero-art" aria-hidden="true">
          <Image
            src="/banana-canopy.webp"
            alt=""
            width={1152}
            height={2048}
            sizes="(min-width: 48rem) 46rem, 100vw"
            preload
          />
        </div>
        <div className="site-frame home-hero-content">
          <h1 id="home-title">
            <span>Know what’s</span>{" "}
            <span className="home-hero-emphasis">on your plate.</span>
          </h1>
          <p className="home-hero-tagline">Check allergens and find ingredient swaps.</p>
        </div>
      </section>

      <HowItWorks />
    </main>
  );
}
