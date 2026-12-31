import gsap from "gsap";
import { useEffect, useRef } from "react";
import { L, setLang, type Lang } from "../i18n.ts";

const DONE_KEY = "phumitch_preloader_done";

/**
 * Intro, once per session: the site sits behind a dark sheet with one round hole in it. The hole
 * follows the pointer (or wanders by itself on touch); a tap anywhere opens it over the whole page.
 * Base.astro sets `data-boot` before first paint; "ready" tells its failsafe the intro is alive.
 */
export default function Preloader({ enabled = true }: { enabled?: boolean }) {
  const sheet = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDivElement>(null);
  const leave = useRef<(() => void) | null>(null);

  useEffect(() => {
    const html = document.documentElement;
    const el = sheet.current;
    if (!enabled || !el || !html.hasAttribute("data-boot")) return;
    html.setAttribute("data-boot", "ready");
    const content = document.querySelector<HTMLElement>(".site-content");
    if (content) content.inert = true;
    dialog.current?.focus({ preventScroll: true });

    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const style = getComputedStyle(el);
    const home = { x: parseFloat(style.getPropertyValue("--hx")) / 100, y: parseFloat(style.getPropertyValue("--hy")) / 100 };
    // The stylesheet aims at the character and the chedi; other pages show their photo or title.
    const subject = document.querySelector(".film__hero, .ny") ? null : document.querySelector(".ab-photo, main h1, main h2");
    if (subject) {
      const box = subject.getBoundingClientRect();
      home.x = (box.left + box.width / 2) / window.innerWidth;
      home.y = Math.min(0.38, (box.top + box.height / 2) / window.innerHeight);
    }
    const rest = () => Math.max(Math.min(window.innerWidth, window.innerHeight) * 0.17, Math.min(108, window.innerHeight * 0.22));
    const hole = { x: window.innerWidth * home.x, y: window.innerHeight * home.y, r: 0 };
    let pointer: { x: number; y: number } | null = null;
    let opening = false;

    const draw = () => {
      el.style.setProperty("--x", `${hole.x}px`);
      el.style.setProperty("--y", `${hole.y}px`);
      el.style.setProperty("--r", `${hole.r}px`);
    };
    const tick = (time: number) => {
      if (!opening) {
        const drift = still ? 0 : rest() * 0.32;
        const to = pointer ?? {
          x: window.innerWidth * home.x + Math.sin(time * 0.9) * drift,
          y: window.innerHeight * home.y + Math.sin(time * 1.3) * drift * 0.6,
        };
        hole.x += (to.x - hole.x) * 0.12;
        hole.y += (to.y - hole.y) * 0.12;
      }
      draw();
    };
    const onMove = (e: PointerEvent) => { if (e.pointerType === "mouse" && !still) pointer = { x: e.clientX, y: e.clientY }; };

    gsap.to(hole, { r: rest(), duration: still ? 0 : 1.1, delay: still ? 0 : 0.15, ease: "back.out(1.7)" });
    gsap.ticker.add(tick);
    window.addEventListener("pointermove", onMove);

    const stop = () => {
      gsap.ticker.remove(tick);
      gsap.killTweensOf(hole);
      window.removeEventListener("pointermove", onMove);
      if (content) content.inert = false;
    };
    const done = () => {
      stop();
      html.removeAttribute("data-boot");
    };

    leave.current = () => {
      if (opening) return;
      opening = true;
      try { sessionStorage.setItem(DONE_KEY, "1"); } catch {}
      html.setAttribute("data-boot", "open");
      window.dispatchEvent(new CustomEvent("crinoid:preloader-done"));
      if (still) { done(); return; }
      gsap.killTweensOf(hole);
      gsap.to(hole, { r: Math.hypot(window.innerWidth, window.innerHeight), duration: 1.15, ease: "power3.inOut", onComplete: done });
    };
    return stop;
  }, [enabled]);

  if (!enabled) return null;

  const enter = (lang?: Lang) => {
    setLang(lang ?? (document.documentElement.lang === "en" ? "en" : "th"));
    leave.current?.();
  };

  return (
    <div className="intro" role="dialog" aria-modal="true" aria-labelledby="intro-title" ref={dialog} tabIndex={-1}
      onClick={() => enter()} onKeyDown={(e) => { if (e.key === "Enter" && e.target === e.currentTarget) enter(); }}
    >
      <div ref={sheet} className="intro__sheet" />
      <div className="intro__copy">
        <p id="intro-title" className="intro__title"><L en="Someone's waiting inside" th="มีคนรออยู่ข้างใน" /></p>
        <button type="button" className="intro__enter"><L en="Tap to enter" th="แตะเพื่อเข้า" /></button>
        <button type="button" className="intro__lang" onClick={(e) => { e.stopPropagation(); enter(document.documentElement.lang === "en" ? "th" : "en"); }}>
          <L en="เข้าแบบภาษาไทย" th="Enter in English" />
        </button>
      </div>
    </div>
  );
}
