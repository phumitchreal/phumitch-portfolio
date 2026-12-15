/**
 * Reveal elements that are mounted after the first paint.
 *
 * The global observer in `Base.astro` only watches `[data-reveal]` elements
 * that exist when the document loads. React islands that refresh their content
 * from Supabase (home work grid, design slideshow, …) mount new cards after
 * that, and those cards would otherwise stay invisible at `opacity: 0`.
 *
 * Uses the same threshold as the global observer so the animation is identical.
 */
export function observeReveals(root: ParentNode | null | undefined): () => void {
  if (!root) return () => {};

  const els = Array.from(
    root.querySelectorAll<HTMLElement>("[data-reveal]:not(.is-revealed)")
  );
  if (els.length === 0) return () => {};

  if (!("IntersectionObserver" in window)) {
    els.forEach((el) => el.classList.add("is-revealed"));
    return () => {};
  }

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-revealed");
        io.unobserve(entry.target);
      });
    },
    { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
  );

  els.forEach((el) => io.observe(el));
  return () => io.disconnect();
}
