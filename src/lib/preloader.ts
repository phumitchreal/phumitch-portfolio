/**
 * Run `cb` once the boot preloader has finished (or immediately when no boot
 * sequence is active).
 *
 * The preloader fires `crinoid:preloader-done` while it slides away and only
 * removes `data-boot` at the very end. Consumers used to check `data-boot` and
 * then add a one-shot event listener, which races: an island that hydrates
 * between those two moments missed the event and left its content hidden.
 * Watching the attribute as well (plus a timeout guard) makes late hydration
 * safe.
 */
export function onPreloaderDone(cb: () => void): () => void {
  if (typeof document === "undefined") return () => {};
  const html = document.documentElement;
  if (!html.hasAttribute("data-boot")) {
    cb();
    return () => {};
  }

  let fired = false;
  let timer = 0;
  let observer: MutationObserver | null = null;

  const cleanup = () => {
    window.removeEventListener("crinoid:preloader-done", fire);
    observer?.disconnect();
    observer = null;
    window.clearTimeout(timer);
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
  // Last-resort guard so a stalled preloader can never leave content hidden.
  timer = window.setTimeout(fire, 3000);

  return () => {
    fired = true;
    cleanup();
  };
}
