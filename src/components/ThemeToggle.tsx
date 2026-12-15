import type React from "react";
import { MoonIcon as Moon } from "@phosphor-icons/react/dist/csr/Moon";
import { SunIcon as Sun } from "@phosphor-icons/react/dist/csr/Sun";

/**
 * Light/dark switch. The icon is pure CSS (html[data-theme] selectors in
 * global.css), so there is no hydration flash; the handler only flips the
 * attribute + localStorage — the exact contract the inline head script reads.
 */
export default function ThemeToggle({ className = "" }: { className?: string }) {
  const toggle = (e: React.MouseEvent) => {
    const root = document.documentElement;
    const next = root.getAttribute("data-theme") === "light" ? "dark" : "light";
    const apply = () => {
      root.setAttribute("data-theme", next);
      try {
        localStorage.setItem("theme", next);
      } catch {}
    };
    const doc = document as any;
    if (!doc.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) return apply();
    root.style.setProperty("--tx", `${e.clientX}px`);
    root.style.setProperty("--ty", `${e.clientY}px`);
    root.classList.add("theme-switching");
    doc.startViewTransition(apply).finished.finally(() => root.classList.remove("theme-switching"));
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label="Toggle theme / สลับธีม"
      title="Theme / ธีม"
      className={`theme-toggle flex h-7 w-7 cursor-pointer items-center justify-center rounded-full bg-mist text-fg-muted transition-colors duration-200 hover:text-fg ${className}`}
    >
      <span className="theme-icon theme-icon--sun">
        <Sun size={14} weight="bold" />
      </span>
      <span className="theme-icon theme-icon--moon">
        <Moon size={14} weight="bold" />
      </span>
    </button>
  );
}

