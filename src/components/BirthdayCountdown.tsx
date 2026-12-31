import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { L } from "../i18n.ts";

/* ---------------------------------------------------------------------------
 * Birthday date math — ภูมิทัศน์ สมศรี (กีต้า) · born 11 August 2008.
 * Single source of truth for every birthday surface on the site.
 * ------------------------------------------------------------------------- */

export const BIRTH_MONTH = 7; // August (zero-indexed, like Date#getMonth)
export const BIRTH_DAY = 11;

export type TimeLeft = { days: number; hours: number; minutes: number; seconds: number };

/** Next 11 August at local midnight — rolls to next year once the day itself starts. */
export function nextBirthday(from: Date = new Date()): Date {
  const year = from.getFullYear();
  const thisYear = new Date(year, BIRTH_MONTH, BIRTH_DAY, 0, 0, 0, 0);
  const targetYear = thisYear.getTime() > from.getTime() ? year : year + 1;
  return new Date(targetYear, BIRTH_MONTH, BIRTH_DAY, 0, 0, 0, 0);
}

const YEAR_MS = 365.25 * 86400000;

function calculateTimeLeft(target: Date): TimeLeft {
  const difference = Math.max(0, target.getTime() - Date.now());
  return {
    days: Math.floor(difference / 86400000),
    hours: Math.floor((difference / 3600000) % 24),
    minutes: Math.floor((difference / 60000) % 60),
    seconds: Math.floor((difference / 1000) % 60),
  };
}

const digitSpring = { type: "spring", stiffness: 260, damping: 30, mass: 1 } as const;

/** One digit in a masked slot; a new value rolls in from above. */
function Digit({ value, reduced }: { value: string; reduced: boolean }) {
  return (
    <span className="cd__digit">
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={value}
          initial={reduced ? false : { y: "-100%", opacity: 0 }}
          animate={{ y: "0%", opacity: 1 }}
          exit={reduced ? { opacity: 0, transition: { duration: 0 } } : { y: "100%", opacity: 0 }}
          transition={digitSpring}
        >
          {value}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

export function Digits({ value, pad = 2, instant = false }: { value: number; pad?: number; instant?: boolean }) {
  const reduced = !!useReducedMotion();
  if (instant) {
    // Too fast to roll: exiting digits would pile up.
    return (
      <span className="cd__digits">
        {String(value).padStart(pad, "0").split("").map((digit, i) => (
          <span key={i} className="cd__digit"><span>{digit}</span></span>
        ))}
      </span>
    );
  }
  return (
    <span className="cd__digits">
      {String(value).padStart(pad, "0").split("").map((digit, i, all) => (
        <Digit key={all.length - i} value={digit} reduced={reduced} />
      ))}
    </span>
  );
}

const units = [
  { key: "hours", en: "Hours", th: "ชั่วโมง" },
  { key: "minutes", en: "Minutes", th: "นาที" },
  { key: "seconds", en: "Seconds", th: "วินาที" },
] as const;

/** Days fill the screen; hours, minutes and seconds sit below, over a bar of the year so far. */
export default function BirthdayCountdown() {
  const [time, setTime] = useState<TimeLeft | null>(null);

  useEffect(() => {
    const tick = () => setTime(calculateTimeLeft(nextBirthday()));
    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const shown = time ?? { days: 0, hours: 0, minutes: 0, seconds: 0 };
  const passed = time ? 1 - Math.min(1, (time.days * 86400000 + time.hours * 3600000) / YEAR_MS) : 0;

  return (
    // Static builds bake zeros into the HTML, so stay hidden until the first client tick.
    <div className="cd" role="timer" style={{ opacity: time ? 1 : 0 }}>
      <p className="cd__days">
        <Digits value={shown.days} pad={1} />
        <span className="cd__unit"><L en="days" th="วัน" /></span>
      </p>
      <div className="cd__bar" aria-hidden="true"><span style={{ transform: `scaleX(${passed})` }} /></div>
      <div className="cd__rest">
        {units.map((unit) => (
          <p key={unit.key}>
            <Digits value={shown[unit.key]} />
            <span className="cd__label"><L en={unit.en} th={unit.th} /></span>
          </p>
        ))}
      </div>
    </div>
  );
}
