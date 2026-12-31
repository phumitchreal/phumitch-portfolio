import { useEffect } from "react";

type TurnstileApi = {
  render: (target: HTMLElement, options: {
    sitekey: string;
    action: string;
    appearance: "interaction-only";
    callback: (token: string) => void;
    "error-callback": () => boolean;
    "before-interactive-callback": () => void;
  }) => string;
  remove: (id: string) => void;
};

declare global {
  interface Window { turnstile?: TurnstileApi }
}

const API = "/api/verify-turnstile";
const SCRIPT = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
/** Must match EXPECTED_ACTION in api/_turnstile.js. */
const ACTION = "site-gate";

let script: Promise<TurnstileApi> | null = null;
function load(): Promise<TurnstileApi> {
  script ??= new Promise((resolve, reject) => {
    const tag = document.createElement("script");
    tag.src = SCRIPT;
    tag.async = true;
    tag.onload = () => (window.turnstile ? resolve(window.turnstile) : reject(new Error("turnstile-missing")));
    tag.onerror = () => reject(new Error("turnstile-blocked"));
    document.head.appendChild(tag);
  });
  return script;
}

/**
 * Silent bot check. Nothing is shown and nothing waits for it: a visitor who passes gets the
 * signed cookie from the API, anyone else simply browses without it. If Cloudflare wants a
 * click, the check is dropped rather than putting a widget on the page.
 */
export default function TurnstileCheck({ siteKey }: { siteKey: string }) {
  useEffect(() => {
    if (!siteKey) return;
    let gone = false;
    let host: HTMLDivElement | null = null;
    let api: TurnstileApi | null = null;
    let id = "";

    const drop = () => {
      if (api && id) api.remove(id);
      id = "";
      host?.remove();
      host = null;
    };

    const run = async () => {
      const status = await fetch(API, { headers: { accept: "application/json" } });
      if (!status.ok) return;
      const { enforced, verified }: { enforced?: boolean; verified?: boolean } = await status.json();
      if (!enforced || verified) return;
      api = await load();
      if (gone) return;
      host = document.createElement("div");
      host.className = "bot-check";
      host.setAttribute("aria-hidden", "true");
      document.body.appendChild(host);
      id = api.render(host, {
        sitekey: siteKey,
        action: ACTION,
        appearance: "interaction-only",
        callback: (token) => {
          fetch(API, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ token }) })
            .catch(() => {})
            .finally(drop);
        },
        "error-callback": () => { window.setTimeout(drop); return true; },
        "before-interactive-callback": () => { window.setTimeout(drop); },
      });
    };
    // Offline, blocked by an extension, or `astro dev`, which has no API: carry on without it.
    run().catch(() => {});

    return () => { gone = true; drop(); };
  }, [siteKey]);

  return null;
}
