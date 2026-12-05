"use client";

export default function GlobalError({ reset }: { reset: () => void }) {
  return (
    <main id="main-content" tabIndex={-1} className="site-frame error-page">
      <section className="state-panel">
        <h1>Something went wrong</h1>
        <p>SafePlate could not complete this request.</p>
        <button type="button" onClick={reset} className="action-button">Try again</button>
      </section>
    </main>
  );
}
