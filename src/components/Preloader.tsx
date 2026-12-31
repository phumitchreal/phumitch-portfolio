import gsap from "gsap";
import { useEffect, useRef } from "react";

const DONE_KEY = "phumitch_preloader_done";

/**
 * Boot screen, first visit of a session only. Waits for the Turnstile gate
 * (`data-gate`) to clear first, then GSAP runs the short sequence, lifts the
 * curtain and announces `crinoid:preloader-done` so the page can start its own
 * entrance.
 */
export default function Preloader({ enabled = true }: { enabled?: boolean }) {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const html = document.documentElement;
    if (!enabled) return;

    let ctx: gsap.Context | null = null;
    let observer: MutationObserver | null = null;
    let started = false;

    const runBoot = () => {
      if (started) return;
      if (!html.hasAttribute("data-boot")) {
        try {
          if (sessionStorage.getItem(DONE_KEY) === "1") return;
        } catch {}
        html.setAttribute("data-boot", "1");
      }
      started = true;
      try { sessionStorage.setItem(DONE_KEY, "1"); } catch {}

      const finish = () => {
        html.removeAttribute("data-boot");
        window.dispatchEvent(new CustomEvent("crinoid:preloader-done"));
      };
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        finish();
        return;
      }

      ctx = gsap.context(() => {
        const q = gsap.utils.selector(root);
        const num = q(".boot__num")[0];
        const count = { v: 0 };
        gsap.timeline({ defaults: { ease: "expo.out" }, onComplete: () => { html.removeAttribute("data-boot"); } })
          .fromTo(q(".boot__disc"), { scale: 0, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 0.45, ease: "back.out(1.6)" })
          .fromTo(q(".boot__logo"), { y: 36, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.45 }, 0.03)
          .fromTo(q(".boot__label"), { y: 10, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.35 }, 0.05)
          .fromTo(q(".boot__bar"), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.22 }, 0.07)
          .fromTo(q(".boot__fill"), { scaleX: 0 }, { scaleX: 1, duration: 0.4, ease: "power2.inOut" }, 0.08)
          .to(count, { v: 100, duration: 0.4, ease: "power2.inOut", onUpdate: () => { if (num) num.textContent = String(Math.round(count.v)); } }, 0.08)
          .to(q(".boot__inner"), { y: -14, autoAlpha: 0, duration: 0.22, ease: "power3.in" }, 0.46)
          .to(root.current, { yPercent: -100, duration: 0.42, ease: "expo.inOut" }, 0.5)
          .add(() => window.dispatchEvent(new CustomEvent("crinoid:preloader-done")), 0.55);
      }, root);
    };

    if (html.hasAttribute("data-gate")) {
      const onGatePassed = () => {
        if (html.hasAttribute("data-gate")) return;
        window.removeEventListener("crinoid:turnstile-passed", onGatePassed);
        observer?.disconnect();
        observer = null;
        runBoot();
      };
      window.addEventListener("crinoid:turnstile-passed", onGatePassed);
      if (typeof MutationObserver !== "undefined") {
        observer = new MutationObserver(() => {
          if (!html.hasAttribute("data-gate")) onGatePassed();
        });
        observer.observe(html, { attributes: true, attributeFilter: ["data-gate"] });
      }
      return () => {
        window.removeEventListener("crinoid:turnstile-passed", onGatePassed);
        observer?.disconnect();
        ctx?.revert();
      };
    }

    runBoot();

    return () => {
      observer?.disconnect();
      ctx?.revert();
    };
  }, [enabled]);

  if (!enabled) return null;
  return (
    <div ref={root} className="boot" role="status" aria-label="Loading">
      <div className="boot__inner">
        <span className="boot__stage"><i className="boot__disc" /><img src="/character-small.webp" alt="" width={128} height={420} className="boot__logo" /></span>
        <p className="boot__label">phumitch.space</p>
        <div className="boot__bar"><span className="boot__fill" /></div>
        <p className="boot__count"><span className="boot__num">0</span>%</p>
      </div>
    </div>
  );
}
