/**
 * TurnstileGuard.tsx — redirect-flow gate (runs FIRST, before boot/language/content).
 *
 * Rendered once in Base.astro on every non-/verify page. On mount it asks the
 * server (`GET /api/verify-turnstile`) whether enforcement is on and whether
 * this visitor already carries a valid signed HttpOnly session cookie.
 *
 *   - enforced and not verified                           → redirect immediately
 *     to `/verify?next=<current path>` (keeping `data-gate="checking"` active
 *     so the site never flashes before the challenge page loads)
 *   - not enforced or already verified                    → cache session flag,
 *     clear `data-gate`, and dispatch `crinoid:turnstile-passed` so Preloader
 *     and LanguageGate can proceed
 *   - API unreachable / error                             → fail-open: clear
 *     `data-gate` and let the visitor in without poisoning the session cache
 */
import { useEffect } from "react";

interface Status {
  enforced?: boolean;
  verified?: boolean;
}

const GATE_OK_KEY = "pv_turnstile_ok";
const GATE_EVENT = "crinoid:turnstile-passed";

function releaseGate() {
  const html = document.documentElement;
  if (html.hasAttribute("data-gate")) {
    html.removeAttribute("data-gate");
  }
  window.dispatchEvent(new CustomEvent(GATE_EVENT));
}

export default function TurnstileGuard({ enabled = true }: { enabled?: boolean }) {
  useEffect(() => {
    if (!enabled) {
      releaseGate();
      return;
    }

    let cancelled = false;

    const checkAndRun = async () => {
      const path = window.location.pathname;
      if (path === "/verify" || path.startsWith("/verify/")) {
        releaseGate();
        return;
      }

      try {
        const res = await fetch("/api/verify-turnstile", {
          credentials: "same-origin",
          headers: { accept: "application/json" },
        });
        if (!res.ok) {
          if (!cancelled) releaseGate();
          return;
        }

        let data: Status | null = null;
        try {
          data = (await res.json()) as Status;
        } catch {
          data = null;
        }
        if (cancelled) return;
        if (!data) {
          releaseGate();
          return;
        }

        if (data.enforced === true && data.verified !== true) {
          try {
            sessionStorage.removeItem(GATE_OK_KEY);
          } catch {}
          const next = encodeURIComponent(path + window.location.search);
          window.location.replace(`/verify?next=${next}`);
          return;
        }

        try {
          sessionStorage.setItem(GATE_OK_KEY, "1");
        } catch {}
        releaseGate();
      } catch {
        /* network down or blocked — never trap the visitor */
        if (!cancelled) releaseGate();
      }
    };

    void checkAndRun();
    return () => {
      cancelled = true;
    };
  }, [enabled]);

  return null;
}
