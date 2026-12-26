/** Scroll-driven scenes: sections are `position: sticky`, JS only writes CSS variables. */

export const clamp01 = (n: number) => Math.min(1, Math.max(0, n));

/** Progress of `value` between `from` and `to`, clamped to 0–1. */
export const span = (value: number, from: number, to: number) => clamp01((value - from) / (to - from));

/**
 * Call `draw` once per frame while the page scrolls or resizes. Does nothing under
 * reduced motion, where the CSS shows every scene in its finished, static state.
 */
export function onScrollFrame(draw: () => void): () => void {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  let frame = 0;
  const queue = () => {
    if (frame || reduce.matches) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      draw();
    });
  };
  queue();
  window.addEventListener("scroll", queue, { passive: true });
  window.addEventListener("resize", queue);
  reduce.addEventListener("change", queue);
  return () => {
    cancelAnimationFrame(frame);
    window.removeEventListener("scroll", queue);
    window.removeEventListener("resize", queue);
    reduce.removeEventListener("change", queue);
  };
}
