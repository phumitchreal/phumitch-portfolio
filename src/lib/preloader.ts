/**
 * Run `cb` once the boot preloader has finished (or immediately when no boot
 * sequence is active).
 *
 * The preloader fires `crinoid:preloader-done` while it slides away and only
 * removes `data-boot` at the very end. Consumers used to check `data-boot` and
 * then add a one-shot event listener, which races: an island that hydrates
 * between those two moments missed the event and left its content hidden.
 * Watching the attribute as well makes late hydration safe. The intro waits for
 * a tap, so there is no timeout here; Base.astro lifts it if it never hydrates.
 */
export function onPreloaderDone(cb: () => void): () => void {
  if (typeof document === "undefined") return () => {};
  const html = document.documentElement;
  if (!html.hasAttribute("data-boot")) {
    cb();
    return () => {};
  }

  let fired = false;
  let observer: MutationObserver | null = null;

  const cleanup = () => {
    window.removeEventListener("crinoid:preloader-done", fire);
    observer?.disconnect();
    observer = null;
  };
  const fire = () => {
    if (fired) return;
    fired = true;
    cleanup();
    cb();
  };

  if (typeof MutationObserver !== "undefined") {
    observer = new MutationObserver(() => {
      if (!html.hasAttribute("data-boot")) fire();
    });
    observer.observe(html, { attributes: true, attributeFilter: ["data-boot"] });
  }
  window.addEventListener("crinoid:preloader-done", fire);

  return () => {
    fired = true;
    cleanup();
  };
}
