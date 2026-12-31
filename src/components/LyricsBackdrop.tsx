import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { song } from "../content/song.ts";
import { parseLyrics } from "../lib/lyrics.ts";
import { EASE } from "../lib/motion.ts";

const ROWS = 6;
const words = parseLyrics(song).filter((line) => !line.label).map((line) => line.text);
const size = Math.ceil(words.length / ROWS);
const rows = Array.from({ length: ROWS }, (_, i) => words.slice(i * size, (i + 1) * size)).filter((row) => row.length > 0);

/** The New Year scenes are already full, and /countdown must stay on its own subject. */
const QUIET = /^\/(newyear|countdown)\/?$/;

/** Giant lyrics running across the page while the song plays; the line being sung cuts through the middle. */
export default function LyricsBackdrop({ playing, line }: { playing: boolean; line: string | null }) {
  const reduced = useReducedMotion() === true;
  const [host, setHost] = useState<Element | null>(null);
  // Inside the page's own stacking context, so the nav and the player stay above it.
  useEffect(() => setHost(QUIET.test(window.location.pathname) ? null : document.querySelector(".site-content")), []);
  if (!host || reduced || rows.length === 0) return null;

  return createPortal(
    <AnimatePresence>
      {playing && (
        <motion.div
          className="lyrics-bg" aria-hidden="true"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.8, ease: EASE }}
        >
          {rows.map((row, i) => (
            <div key={i} className="lyrics-bg__row" style={{ order: i < ROWS / 2 ? 0 : 2, animationDuration: `${110 + ((i * 17) % 40)}s`, animationDirection: i % 2 ? "reverse" : undefined }}>
              {[0, 1].map((copy) => <span key={copy}>{row.map((text, k) => <span key={k}>{text}</span>)}</span>)}
            </div>
          ))}
          <div className="lyrics-bg__now">
            <AnimatePresence mode="popLayout" initial={false}>
              {line && (
                <motion.p
                  key={line}
                  initial={{ opacity: 0, x: "12vw" }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: "-12vw" }}
                  transition={{ duration: 0.6, ease: EASE }}
                >
                  {line}
                </motion.p>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      )}
    </AnimatePresence>,
    host,
  );
}
