import Link from "next/link";

export default function NotFound() {
  return (
    <main id="main-content" tabIndex={-1} className="site-frame error-page">
      <section className="state-panel">
        <h1>Page not found</h1>
        <p>The page you requested could not be found.</p>
        <Link href="/recipes" className="action-button">Browse recipes</Link>
      </section>
    </main>
  );
}
