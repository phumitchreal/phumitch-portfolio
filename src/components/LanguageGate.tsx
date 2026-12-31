import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import ZTIcon from "./ZTIcon.tsx";
import { setLang } from "../i18n.ts";

const EASE = [0.16, 1, 0.3, 1] as const;

export default function LanguageGate({ enabled = true }: { enabled?: boolean }) {
  const [show, setShow] = useState(false);
  const [fading, setFading] = useState(false);

  useEffect(() => {
    if (!enabled) return;
    const html = document.documentElement;
    let cancelled = false;
    let observer: MutationObserver | null = null;

    const maybeShow = () => {
      if (cancelled) return;
      try {
        if (localStorage.getItem("crinoid_lang") !== null) return;
        setShow(true);
      } catch {}
    };

    const isBlocked = () =>
      html.hasAttribute("data-gate") || html.hasAttribute("data-boot");

    if (!isBlocked()) {
      maybeShow();
      return;
    }

    const onReady = () => {
      if (isBlocked()) return;
      window.removeEventListener("crinoid:turnstile-passed", onReady);
      window.removeEventListener("crinoid:preloader-done", onReady);
      observer?.disconnect();
      observer = null;
      maybeShow();
    };
    window.addEventListener("crinoid:turnstile-passed", onReady);
    window.addEventListener("crinoid:preloader-done", onReady);
    if (typeof MutationObserver !== "undefined") {
      observer = new MutationObserver(() => {
        if (!isBlocked()) onReady();
      });
      observer.observe(html, {
        attributes: true,
        attributeFilter: ["data-gate", "data-boot"],
      });
    }

    return () => {
      cancelled = true;
      window.removeEventListener("crinoid:turnstile-passed", onReady);
      window.removeEventListener("crinoid:preloader-done", onReady);
      observer?.disconnect();
    };
  }, [enabled]);

  const choose = (lang: string) => {
    setLang(lang === "th" ? "th" : "en");
    window.dispatchEvent(new CustomEvent("crinoid:lang-chosen", { detail: { lang } }));
    setFading(true);
    window.setTimeout(() => setShow(false), 450);
  };

  if (!show) return null;

  const Btn = `inline-flex h-10 cursor-pointer items-center justify-center rounded-full border border-line-strong bg-transparent px-7 text-sm font-medium text-fg transition-colors duration-200 hover:border-line hover:bg-mist`;

  return (
    <motion.div
      initial={{ opacity: 1 }}
      animate={{ opacity: fading ? 0 : 1 }}
      transition={{ duration: 0.45, ease: EASE }}
      className="fixed inset-0 z-[10000] flex flex-col items-center justify-center bg-bg px-6"
      style={{ pointerEvents: fading ? "none" : "auto" }}
    >
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: EASE }}
        className="flex flex-col items-center text-center"
      >
        <ZTIcon size={40} className="mb-8" />

        <h1
          className="text-[17px] font-medium tracking-[-0.01em] text-fg"
          style={{ fontFamily: "var(--font-body)" }}
        >
          Choose a language
        </h1>
        <p className="mt-1.5 text-[13px] text-fg-muted">เลือกภาษาเพื่อเข้าสู่เว็บไซต์</p>

        <div className="mt-8 flex items-center gap-3">
          <button onClick={() => choose("th")} className={Btn}>
            ไทย
          </button>
          <button onClick={() => choose("en")} className={Btn}>
            English
          </button>
        </div>

        <p className="mt-9 text-[12px] text-fg-dim">
          เปลี่ยนภาษาได้ทุกเมื่อจากแถบด้านบน · Change it anytime from the top bar
        </p>
      </motion.div>
    </motion.div>
  );
}