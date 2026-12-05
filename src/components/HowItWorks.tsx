"use client";

import { useEffect, useRef } from "react";

const steps = [
  { title: "Choose your allergens", description: "Select what you avoid in the Recipe Network. Your profile follows you as you open recipes." },
  { title: "Compare the results", description: "Search the full collection and see which recipes match your selected allergens." },
  { title: "Check ingredients and swaps", description: "Open a recipe to see the matching ingredients and any alternatives recorded in the graph." },
];

export default function HowItWorks() {
  const list = useRef<HTMLOListElement>(null);

  useEffect(() => {
    if (!list.current || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.setAttribute("data-revealed", "");
        observer.unobserve(entry.target);
      }
    }, { threshold: 0.2 });

    Array.from(list.current.children).forEach((item) => observer.observe(item));
    return () => observer.disconnect();
  }, []);

  return (
    <section className="home-guide" id="how-it-works" aria-labelledby="guide-title">
      <div className="site-frame guide-inner">
        <div className="guide-heading">
          <h2 id="guide-title">How it works</h2>
          <p>From your allergen profile to the ingredients on the plate.</p>
        </div>
        <ol ref={list} role="list">
          {steps.map(({ title, description }, index) => (
            <li key={title}>
              <span aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
              <div><h3>{title}</h3><p>{description}</p></div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
