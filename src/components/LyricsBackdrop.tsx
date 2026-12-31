import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useEffect, useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import { EASE } from "../lib/motion.ts";

/** The countdown scenes are already full, and /countdown must stay on its own subject. */
const QUIET = /^\/(newyear|countdown|birthday)\/?$/;

/** Letters that take up width; Thai vowels and tone marks sit above or below. */
const width = (text: string) => text.replace(/[\u0e31\u0e34-\u0e3a\u0e47-\u0e4e]/g, "").length;

/** Cut a line near its middle, between words. */
function halves(line: string): [string, string] {
  const words = typeof Intl.Segmenter === "function"
    ? Array.from(new Intl.Segmenter("th", { granularity: "word" }).segment(line), (part) => part.segment)
    : line.split(/(?<= )/);
  const total = width(line);
  let left = "";
  for (const word of words) {
    if (left && width(left) + width(word) / 2 > total / 2) break;
    left += word;
  }
  return [left.trim(), line.slice(left.length).trim()];
}

/**
 * The line being sung, set large behind the page while the song plays. On the homepage it
 * parts around the character the way the name does; elsewhere it runs along the bottom.
 */
export default function LyricsBackdrop({ playing, line }: { playing: boolean; line: string | null }) {
  const reduced = useReducedMotion() === true;
  const [host, setHost] = useState<Element | null>(null);
  useEffect(() => {
    if (QUIET.test(window.location.pathname)) return;
    const find = () => {
      const hero = document.querySelector(".film__hero");
      if (!hero) setHost(document.querySelector("main"));
      else if (hero.closest("[data-live]")) setHost(hero);
    };
    find();
    window.addEventListener("crinoid:hero-live", find);
    return () => window.removeEventListener("crinoid:hero-live", find);
  }, []);
  if (!host || reduced) return null;

  const [left, right] = halves(line ?? "");
  const size = { "--half": Math.max(width(left), width(right), 7), "--whole": Math.max(width(line ?? ""), 14) } as CSSProperties;

  return createPortal(
    <div className="lyrics-bg" data-around={host.matches(".film__hero") ? "" : undefined} aria-hidden="true">
      <AnimatePresence>
        {playing && line && (
          <motion.p key={line} style={size} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.18 } }} transition={{ duration: 0.45, delay: 0.14, ease: EASE }}>
            {/* Slides in fast, then keeps drifting until the next line. */}
            <motion.span initial={{ x: "5vw" }} animate={{ x: ["5vw", "0vw", "-1.5vw"] }} transition={{ duration: 5, times: [0, 0.14, 1], ease: [EASE, "linear"] }}>{left} </motion.span>
            <motion.span initial={{ x: "9vw" }} animate={{ x: ["9vw", "0vw", "-1.5vw"] }} transition={{ duration: 5, times: [0, 0.18, 1], ease: [EASE, "linear"] }}>{right}</motion.span>
          </motion.p>
        )}
      </AnimatePresence>
    </div>,
    host,
  );
}
