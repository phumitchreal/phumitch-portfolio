import gsap from "gsap";
import { useEffect, useRef } from "react";
import { lookAtThis, oldFriend } from "../content/intro.ts";
import { setLang } from "../i18n.ts";
import { songAudio } from "../lib/songAudio.ts";
import IntroChat from "./IntroChat.tsx";

/**
 * Intro, every time the site is opened: a lock screen with a message on it. One tap opens the chat
 * and starts the song; the messages land on its opening bars, the first lines of the verse are the
 * reply, and then the page opens by itself. The character stands where the homepage has him, so there only the clock turns
 * into the name. Moving between pages does not bring it back.
 * Base.astro sets `data-boot` before first paint; "ready" tells its failsafe the intro is alive.
 */
export default function Preloader({ enabled = true, quiet = false }: { enabled?: boolean; quiet?: boolean }) {
  const root = useRef<HTMLDivElement>(null);
  const chat = quiet ? lookAtThis : oldFriend;

  useEffect(() => {
    const html = document.documentElement;
    if (!enabled || !html.hasAttribute("data-boot")) return;
    html.setAttribute("data-boot", "ready");
    // Get the song on its way while the visitor reads the notification.
    const el = chat.verse > 0 ? songAudio() : null;
    if (el) el.preload = "auto";
    const content = document.querySelector<HTMLElement>(".site-content");
    if (content) content.inert = true;
    root.current?.focus({ preventScroll: true });
    return () => { if (content) content.inert = false; };
  }, [enabled, chat]);

  if (!enabled) return null;

  const enter = (from: DOMRect | null) => {
    const html = document.documentElement;
    const el = root.current;
    const done = () => {
      html.removeAttribute("data-boot");
      const content = document.querySelector<HTMLElement>(".site-content");
      if (content) content.inert = false;
    };
    html.setAttribute("data-boot", "open");
    window.dispatchEvent(new CustomEvent("crinoid:preloader-done"));
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      done();
      return;
    }
    const { innerWidth: w, innerHeight: h } = window;
    el.style.setProperty("--x", `${from ? from.left + from.width / 2 : w / 2}px`);
    el.style.setProperty("--y", `${from ? from.top + from.height / 2 : h / 2}px`);
    gsap.fromTo(el, { "--r": "0px" }, { "--r": `${Math.hypot(w, h)}px`, duration: 1.1, ease: "power3.inOut", onComplete: done });
  };

  return (
    <div ref={root} className="intro" role="dialog" aria-modal="true" aria-label="phumitch.space" tabIndex={-1}>
      <IntroChat chat={chat} onEnter={enter} onLang={(lang) => setLang(lang ?? (document.documentElement.lang === "en" ? "en" : "th"))} />
    </div>
  );
}
