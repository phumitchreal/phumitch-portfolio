import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { Digits } from "./BirthdayCountdown.tsx";
import { L } from "../i18n.ts";
import { arches, COURSES, DISTANCE, GARLANDS, PALMS, RIPPLES, seeded, TREES } from "../lib/chedi.ts";
import { Fireworks, SPARKS, type LaunchOptions } from "../lib/fireworks.ts";

type Now = {
  year: number;
  party: boolean;
  left: number;
  /** Prank page only: 0–1 while the clock runs away, before the last ten seconds. */
  rush?: number;
  /** Prank page only: the countdown is over and the question is up. */
  asked?: boolean;
};

export type Ask = { en: string; th: string };

/** Prank page: seconds of an ordinary countdown, then how long the clock runs away. */
const HOLD = 12;
const RUSH = 5;

/** The visitor is really looking: intro overlays are gone and the tab is in front. */
function watching(): boolean {
  const html = document.documentElement;
  if (document.hidden || html.hasAttribute("data-gate") || html.hasAttribute("data-boot")) return false;
  try {
    return localStorage.getItem("crinoid_lang") !== null;
  } catch {
    return true;
  }
}

/** Turns the honest clock into the prank one. `seen` = seconds the visitor has been watching. */
function trick(real: Now, seen: number, from: number | null, reduced: boolean): Now {
  if (from === null) return real.party && seen > 6 ? { ...real, asked: true } : real;
  const run = seen - HOLD;
  const rush = reduced ? 0 : RUSH;
  if (run < rush) {
    const p = run / rush;
    // Even steps on a log scale: hours, minutes and seconds all get their turn to blur past.
    return { ...real, left: Math.round(from * (10 / from) ** p), rush: p };
  }
  const left = 10 - Math.floor(run - rush);
  return left > 0 ? { ...real, left } : { ...real, party: true, left: 0, asked: true };
}

/** Whole seconds until the next local New Year. 1 January itself is the party. */
function read(offset: number): Now {
  const now = new Date(Date.now() + offset);
  const year = now.getFullYear();
  if (now.getMonth() === 0 && now.getDate() === 1) return { year, party: true, left: 0 };
  const target = new Date(year + 1, 0, 1).getTime();
  return { year: year + 1, party: false, left: Math.ceil((target - now.getTime()) / 1000) };
}

/** `?demo=15` starts the page 15 seconds before midnight. */
function demoOffset(): number {
  const demo = Number(new URLSearchParams(window.location.search).get("demo"));
  if (!(demo > 0)) return 0;
  return new Date(new Date().getFullYear() + 1, 0, 1).getTime() - demo * 1000 - Date.now();
}

const random = seeded(2027);
const STARS = Array.from({ length: 150 }, (_, i) => ({
  x: Math.round((random() - 0.5) * 3600),
  y: Math.round(-460 + random() ** 1.4 * 1250),
  r: +(0.9 + random() ** 3 * 2.4).toFixed(1),
  o: +(0.2 + random() * 0.6).toFixed(2),
  twinkle: i % 6 === 0 ? +(random() * 5).toFixed(1) : null,
}));

/** Gold dust drifting up through the lamplight. */
const DUST = Array.from({ length: 46 }, () => ({
  x: Math.round((random() - 0.5) * 1900),
  y: Math.round(420 + random() * 560),
  r: +(1.2 + random() * 2.6).toFixed(1),
  delay: +(random() * 9).toFixed(1),
}));

/** Searchlights: [base x, angle, length]. */
const BEAMS = [[-420, -34, 1500], [-250, -15, 1700], [250, 17, 1700], [420, 36, 1500]] as const;

const TERRACE_ARCHES = arches(34, 478, 994, 34);
const CLOISTER_ARCHES = arches(30, 384, 901, 19);

const STILL: LaunchOptions[] = [
  { x: -560, y: -60, color: "coral", radius: 230 },
  { x: 0, y: -130, kind: "willow", radius: 260 },
  { x: 590, y: 0, color: "ice", radius: 210 },
];
const STILL_HEARTS: LaunchOptions[] = [
  { x: -430, y: 180, kind: "heart", color: "coral", radius: 190 },
  { x: 430, y: 180, kind: "heart", color: "coral", radius: 190 },
];

const pick = <T,>(list: readonly T[]): T => list[Math.floor(Math.random() * list.length)];

/** The chapel in front of the chedi: three stacked Thai gables over a lit door. */
function Chapel() {
  const roof = (y: number, w: number, h: number) =>
    `M0 ${y - h}Q${w * 0.3} ${y - h * 0.34} ${w} ${y}l${w * 0.09} ${-h * 0.13}l${-w * 0.02} ${h * 0.24}H${-w * 1.07}l${-w * 0.02} ${-h * 0.24}l${w * 0.09} ${h * 0.13}Q${-w * 0.3} ${y - h * 0.34} 0 ${y - h}Z`;
  return (
    <g>
      <path className="ny__stone" d="M-74 1002V930H74V1002Z" />
      <path className="ny__roof" d={roof(938, 104, 74)} />
      <path className="ny__roof" d={roof(917, 76, 72)} />
      <path className="ny__roof" d={roof(894, 50, 70)} />
      <path className="ny__lamp" d="M0 824v-20M-15 1002V966Q0 942 15 966V1002ZM-52 990V966Q-44 954 -36 966V990ZM36 990V966Q44 954 52 966V990Z" />
    </g>
  );
}

/** Painted once per second at most; each course fades its whole light group in. */
function Chedi({ lit }: { lit: number }) {
  return COURSES.map((course, i) => (
    <g key={i}>
      <path className="ny__course" d={course.d} fill="url(#ny-dim)" />
      <g className="ny__light" data-on={i < lit ? "" : undefined}>
        <path className="ny__course" d={course.d} fill="url(#ny-lit)" />
        <path d={course.d} fill="url(#ny-pools)" opacity={course.flood} />
        <path d={course.d} fill="url(#ny-sheen)" opacity={0.45 + course.flood * 0.4} />
        {course.tiled && (
          <path className="ny__tiles" d={course.middle} strokeWidth={course.height * 0.94} strokeDashoffset={i % 2 ? 4.5 : 0} />
        )}
        {course.tiled && (
          <path className="ny__glints" d={course.middle} strokeWidth={course.height * 0.5} strokeDashoffset={i * 47} />
        )}
        <path className="ny__shade" d={course.d} opacity={course.shade} />
        <path className="ny__lip" d={course.lip} opacity={0.6 - course.shade * 0.5} />
      </g>
    </g>
  ));
}

/** Cloud texture in its own layer: the noise is rasterised once, never per firework frame. */
function Clouds() {
  return (
    <svg className="ny__clouds" aria-hidden="true" focusable="false">
      <filter id="ny-noise" x="0" y="0" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency="0.0022 0.0065" numOctaves="5" seed="8" />
        <feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  2.6 0.9 0 0 -1.45" result="cover" />
        <feFlood style={{ floodColor: "var(--ny-cloud)" }} />
        <feComposite in2="cover" operator="in" />
      </filter>
      <rect width="100%" height="100%" filter="url(#ny-noise)" />
    </svg>
  );
}

/** Share of the stage height the chedi takes. */
const SCALE = 0.57;

/**
 * One compositor layer of the scene. They share a coordinate system; splitting them means
 * a firework frame never repaints the temple, whose shading is hundreds of paths.
 */
function Layer({ children }: { children: React.ReactNode }) {
  return (
    <svg className="ny__scene" aria-hidden="true" focusable="false">
      {/* Sized by height and wider than any phone, so the temple bleeds off narrow screens. */}
      <svg x="-150%" y="26%" width="400%" height={`${SCALE * 100}%`} viewBox="-500 0 1000 1000" overflow="visible">{children}</svg>
    </svg>
  );
}

function Scene({ lit, sky }: { lit: number; sky: React.RefObject<SVGGElement | null> }) {
  return (
    <>
    <Layer>
      <defs>
        <linearGradient id="ny-beam" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="var(--ny-gold)" stopOpacity="0.5" />
          <stop offset="0.5" stopColor="var(--ny-gold)" stopOpacity="0.12" />
          <stop offset="1" stopColor="var(--ny-gold)" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="ny-roof" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="var(--ny-umber)" />
          <stop offset="1" stopColor="var(--ny-copper)" />
        </linearGradient>
        <linearGradient id="ny-depth" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="var(--stage)" stopOpacity="0.25" />
          <stop offset="0.3" stopColor="var(--stage)" stopOpacity="0.6" />
          <stop offset="1" stopColor="var(--stage)" />
        </linearGradient>
        {SPARKS.map((color) => (
          <radialGradient key={color} id={`ny-flash-${color}`}>
            <stop offset="0" stopColor={`var(--ny-${color})`} stopOpacity="0.8" />
            <stop offset="0.35" stopColor={`var(--ny-${color})`} stopOpacity="0.22" />
            <stop offset="1" stopColor={`var(--ny-${color})`} stopOpacity="0" />
          </radialGradient>
        ))}
        <radialGradient id="ny-halo">
          <stop offset="0" stopColor="var(--ny-amber)" stopOpacity="0.5" />
          <stop offset="0.5" stopColor="var(--ny-amber)" stopOpacity="0.13" />
          <stop offset="1" stopColor="var(--ny-amber)" stopOpacity="0" />
        </radialGradient>
        {/* Bounding-box gradients: every course is shaded as its own cylinder. */}
        <linearGradient id="ny-dim">
          <stop offset="0" stopColor="var(--ny-stone-dark)" />
          <stop offset="0.34" stopColor="var(--ny-stone)" />
          <stop offset="0.86" stopColor="var(--ny-stone-dark)" />
          <stop offset="1" stopColor="var(--ny-moon)" />
        </linearGradient>
        <linearGradient id="ny-lit">
          <stop offset="0" stopColor="var(--ny-umber)" />
          <stop offset="0.09" stopColor="var(--ny-ember)" />
          <stop offset="0.24" stopColor="var(--ny-copper)" />
          <stop offset="0.38" stopColor="var(--ny-amber)" />
          <stop offset="0.52" stopColor="var(--ny-copper)" />
          <stop offset="0.76" stopColor="var(--ny-ember)" />
          <stop offset="0.95" stopColor="var(--ny-umber)" />
          <stop offset="1" stopColor="var(--ny-moon)" />
        </linearGradient>
        {/* Pools of light from the lamps standing around each tier. */}
        <linearGradient id="ny-pools">
          {[0.12, 0.38, 0.66, 0.89].flatMap((at, i) => {
            const reach = [0.07, 0.13, 0.13, 0.06][i];
            return [
              <stop key={`${at}a`} offset={at - reach} stopColor="var(--ny-gold)" stopOpacity="0.05" />,
              <stop key={at} offset={at} stopColor={i === 1 ? "var(--ny-ivory)" : "var(--ny-gold)"} stopOpacity={[0.5, 0.95, 0.7, 0.3][i]} />,
              <stop key={`${at}b`} offset={at + reach} stopColor="var(--ny-gold)" stopOpacity="0.05" />,
            ];
          })}
        </linearGradient>
        <linearGradient id="ny-sheen">
          <stop offset="0.2" stopColor="var(--ny-gold)" stopOpacity="0" />
          <stop offset="0.37" stopColor="var(--ny-ivory)" stopOpacity="0.75" />
          <stop offset="0.6" stopColor="var(--ny-gold)" stopOpacity="0" />
        </linearGradient>
      </defs>

      {STARS.filter((star) => star.twinkle === null).map((star, i) => (
        <circle key={i} className="ny__star" cx={star.x} cy={star.y} r={star.r} opacity={star.o} />
      ))}
      <ellipse className="ny__halo" cx="0" cy="700" rx="1150" ry="780" fill="url(#ny-halo)" style={{ opacity: 0.25 + (lit / 60) * 0.75 }} />
      <path className="ny__distance" d={DISTANCE} />
    </Layer>

    {/* Everything that moves every frame lives here; the layers around it stay cached. */}
    <Layer>
      {STARS.filter((star) => star.twinkle !== null).map((star, i) => (
        <circle key={i} className="ny__star ny__star--twinkle" cx={star.x} cy={star.y} r={star.r} opacity={star.o} style={{ animationDelay: `${-(star.twinkle ?? 0)}s` }} />
      ))}
      <g className="ny__beams" style={{ opacity: 0.3 + (lit / 60) * 0.7 }}>
        {BEAMS.map(([x, angle, length], i) => (
          <g key={x} transform={`translate(${x} 985) rotate(${angle})`}>
            <path className="ny__beam" d={`M-7 0L-95 ${-length}H95L7 0Z`} fill="url(#ny-beam)" style={{ animationDelay: `${-i * 3.7}s` }} />
          </g>
        ))}
      </g>
      <g ref={sky} />
      {DUST.map((mote, i) => (
        <circle key={i} className="ny__dust" cx={mote.x} cy={mote.y} r={mote.r} style={{ animationDelay: `${-mote.delay}s` }} />
      ))}
    </Layer>

    <Layer>

      <ellipse className="ny__halo" cx="0" cy="985" rx="820" ry="210" fill="url(#ny-halo)" style={{ opacity: 0.4 + (lit / 60) * 0.6 }} />
      <g id="ny-temple">
        <Chedi lit={lit} />
        <path className="ny__lamp" d={CLOISTER_ARCHES} />
        <path className="ny__lamp" d={TERRACE_ARCHES} />
      </g>
      <path className="ny__ground" d={PALMS} />
      <path className="ny__ground" d={TREES} />
      {GARLANDS.map((d) => <path key={d} className="ny__wire" d={d} />)}
      <g className="ny__strings" data-beat={lit % 2}>
      {GARLANDS.map((d, i) => (
        <g key={d}>
          <path className="ny__bulbs" d={d} data-hue={i % 4} />
          <path className="ny__bulbs ny__bulbs--b" d={d} data-hue={(i + 2) % 4} />
        </g>
      ))}
      </g>
      <Chapel />

      {/* Wet stone: the whole night again, upside down and squashed. */}
      <path className="ny__ground" d="M-3000 1000H3000V2200H-3000Z" />
      <g transform="translate(0 1500) scale(1 -0.5)">
        <use href="#ny-temple" opacity="0.75" />
      </g>
      <path className="ny__ripples" d={RIPPLES} />
      <path d="M-3000 1000H3000V1320H-3000Z" fill="url(#ny-depth)" />
      <path className="ny__ground" d="M-3000 994H-478V1004H3000V994H478V1000H-478V994ZM-3000 1319H3000V2200H-3000Z" />
    </Layer>
    </>
  );
}

function Unit({ en, th }: { en: string; th: string }) {
  return <span className="ny__unit"><L en={en} th={th} /></span>;
}

/** The two numbers either side of the spire: always the two units that matter most right now. */
function Pair({ now }: { now: Now }) {
  if (now.party) {
    const [en, th] = [String(now.year), String(now.year + 543)];
    return (
      <>
        <p className="ny__side"><L en={en.slice(0, 2)} th={th.slice(0, 2)} /></p>
        <p className="ny__side"><L en={en.slice(2)} th={th.slice(2)} /></p>
      </>
    );
  }
  const hours = Math.floor(now.left / 3600) % 24;
  const minutes = Math.floor(now.left / 60) % 60;
  const seconds = now.left % 60;
  const instant = now.rush !== undefined;
  if (now.left < 60) {
    return (
      <>
        <p className="ny__side"><Digits value={Math.floor(seconds / 10)} pad={1} instant={instant} /></p>
        <p className="ny__side"><Digits value={seconds % 10} pad={1} instant={instant} /></p>
      </>
    );
  }
  if (now.left < 3600) {
    return (
      <>
        <p className="ny__side"><Digits value={minutes} instant={instant} /><Unit en="minutes" th="นาที" /></p>
        <p className="ny__side"><Digits value={seconds} instant={instant} /><Unit en="seconds" th="วินาที" /></p>
      </>
    );
  }
  return (
    <>
      <p className="ny__side"><Digits value={hours} instant={instant} /><Unit en="hours" th="ชั่วโมง" /></p>
      <p className="ny__side"><Digits value={minutes} instant={instant} /><Unit en="minutes" th="นาที" /></p>
    </>
  );
}

function Title({ now }: { now: Now | null }) {
  if (!now) return <L en="New Year countdown" th="นับถอยหลังปีใหม่" />;
  if (now.party) return <L en="Happy New Year" th="สวัสดีปีใหม่" />;
  const days = Math.floor(now.left / 86400);
  return (
    <L
      en={`${now.year} begins in${days ? ` ${days} ${days === 1 ? "day" : "days"}` : ""}`}
      th={`ปี ${now.year + 543} จะมาถึงในอีก${days ? ` ${days} วัน` : ""}`}
    />
  );
}

type Answer = "yes" | "later" | null;

function Question({ ask, answer }: { ask: Ask; answer: Answer }) {
  if (answer === "yes") return <L en="We're together now" th="เป็นแฟนกันแล้วนะคะ" />;
  return <L en={ask.en} th={ask.th} />;
}

function Reply({ answer, onAnswer }: { answer: Answer; onAnswer: (answer: Answer) => void }) {
  return (
    <div className="ny__reply" aria-live="polite">
      {answer === "yes" ? (
        <>
          <p><L en="Thank you for saying yes. Go tell me yourself!" th="ขอบคุณที่ตอบตกลงนะคะ ทักมาบอกพี่ด้วยน้า" /></p>
          <a className="btn-primary" href="https://ig.me/m/null_phumitch" target="_blank" rel="noopener" data-no-redirect>
            <L en="Message me on Instagram" th="ทักพี่ใน Instagram" />
          </a>
        </>
      ) : (
        <>
          <p>
            {answer === "later"
              ? <L en="Take all the time you need. Any answer is okay." th="ไม่ต้องรีบเลยค่ะ คำตอบไหนพี่ก็โอเคนะ" />
              : <L en="The New Year was only an excuse to ask." th="ปีใหม่เป็นแค่ข้ออ้างค่ะ พี่อยากถามเรื่องนี้" />}
          </p>
          <div className="ny__choices">
            <button type="button" className="btn-primary" onClick={() => onAnswer("yes")}><L en="Yes, I will" th="เป็นค่ะ" /></button>
            {answer === null && (
              <button type="button" className="btn-ghost" onClick={() => onAnswer("later")}><L en="Let me think" th="ขอคิดดูก่อนนะ" /></button>
            )}
          </div>
        </>
      )}
    </div>
  );
}

/**
 * New Year countdown. Phra Pathom Chedi is the seconds hand: one course lights up every
 * second, and a full minute sends a shell up from its tip.
 *
 * With `ask`, it is the same page for a few seconds; then the clock runs away to zero and
 * asks that question instead of celebrating.
 */
export default function NewYearCountdown({ ask }: { ask?: Ask }) {
  const reduced = !!useReducedMotion();
  const [now, setNow] = useState<Now | null>(null);
  const [answer, setAnswer] = useState<Answer>(null);
  const latest = useRef<Now | null>(null);
  const accepted = useRef(false);
  const asked = !!now?.asked;
  const stillHearts = reduced && asked;
  const reply = (next: Answer) => {
    accepted.current = next === "yes";
    setAnswer(next);
  };
  const sky = useRef<SVGGElement>(null);

  useEffect(() => {
    const offset = demoOffset();
    let timer = 0;
    const asking = !!ask;
    let seen = 0;
    let from: number | null = null;
    let last = Date.now();
    const tick = () => {
      let next = read(offset);
      if (asking) {
        const time = Date.now();
        if (watching()) seen += Math.min(2, (time - last) / 1000);
        last = time;
        // Too close to the real midnight to fake it: let the true countdown finish.
        if (from === null && seen >= HOLD && !next.party && next.left > 30) from = next.left;
        // Once zero has shown, nothing may bring the clock back.
        next = latest.current?.asked ? latest.current : trick(next, seen, from, reduced);
        if (latest.current && !latest.current.party && next.party) next = { ...next, asked: true };
      }
      latest.current = next;
      setNow(next);
      if (next.asked) return;
      if (from !== null) {
        timer = window.setTimeout(tick, next.rush === undefined ? 100 : 50);
        return;
      }
      // Wake just after the next whole second instead of drifting on an interval.
      timer = window.setTimeout(tick, 1005 - ((Date.now() + offset) % 1000));
    };
    tick();
    return () => window.clearTimeout(timer);
  }, [ask, reduced]);

  useEffect(() => {
    const group = sky.current;
    const svg = group?.closest<SVGSVGElement>(".ny__scene");
    if (!group || !svg) return;
    const show = new Fireworks(group);
    if (reduced) {
      show.still(stillHearts ? STILL_HEARTS : STILL);
      return () => show.clear();
    }

    /** Half the visible sky, in scene units. */
    const reach = () => (window.innerWidth / 2 / ((svg.clientHeight || 1) * SCALE)) * 1000;
    const scatter = (): LaunchOptions => {
      const half = Math.min(1500, reach());
      const side = Math.random() < 0.5 ? -1 : 1;
      return {
        x: side * (half * 0.25 + Math.random() * half * 0.7),
        y: -330 + Math.random() * 480,
        color: pick(SPARKS),
        kind: Math.random() < 0.25 ? "willow" : "peony",
        radius: (210 + Math.random() * 170) * Math.min(1, 0.55 + half / 1600),
      };
    };

    /** One heart each side of the spire, where the numbers stood. */
    const hearts = () => {
      const half = reach();
      const x = Math.min(480, half * 0.52);
      const radius = Math.min(230, half * 0.4);
      show.launch({ x: -x, y: 150, kind: "heart", color: "coral", radius });
      show.launch({ x, y: 150, kind: "heart", color: "coral", radius, delay: 0.35 });
    };

    let timer = 0;
    let volley = false;
    let shots = 0;
    let visible = true;
    const next = () => {
      const state = latest.current;
      let wait = 1700 + Math.random() * 1300;
      if (state && visible && !document.hidden) {
        if (state.party) {
          if (!volley) {
            // Midnight: the tip fires first, then the whole horizon.
            volley = true;
            if (state.asked) {
              hearts();
              timer = window.setTimeout(next, 2300);
              return;
            }
            const half = Math.min(1300, reach());
            show.launch({ x: 0, y: -150, fromX: 0, fromY: 0, kind: "willow", radius: 430 });
            [-0.85, -0.5, 0.5, 0.85].forEach((at, i) =>
              show.launch({ x: at * half, y: i % 3 ? -190 : 40, color: SPARKS[i], radius: 310, delay: 0.25 + (i % 3 ? 0 : 0.3) }),
            );
          } else if (state.asked && !accepted.current) {
            // Keep the sky to the hearts while the question is open.
            hearts();
            timer = window.setTimeout(next, 2600);
            return;
          } else if (show.count < 9) {
            if (state.asked && shots % 4 === 0) hearts();
            show.launch(scatter());
            if (shots < 70) show.launch({ ...scatter(), delay: 0.2 });
          }
          shots += 1;
          wait = shots < 70 ? 620 + Math.random() * 320 : 1300 + Math.random() * 900;
        } else if (state.left > 10) {
          show.launch(scatter());
          if (state.left < 600) wait *= 0.6;
        } else {
          // The last ten seconds stay quiet; check often so midnight lands on time.
          wait = 60;
        }
        if (!state.party && state.left <= 14) wait = 60 + Math.max(0, state.left - 10) * 900;
      }
      timer = window.setTimeout(next, wait);
    };

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) show.start();
      else show.stop();
    });
    observer.observe(svg);
    timer = window.setTimeout(next, 500);

    const chime = () => {
      if (visible && !document.hidden) show.launch({ x: 0, y: -140, fromX: 0, fromY: 0, kind: "willow", radius: 300 });
    };
    svg.addEventListener("ny:minute", chime);

    return () => {
      window.clearTimeout(timer);
      observer.disconnect();
      svg.removeEventListener("ny:minute", chime);
      show.stop();
      show.clear();
    };
  }, [reduced, stillHearts]);

  const seconds = now ? now.left % 60 : 0;
  const lit = !now ? 0 : now.rush !== undefined ? Math.round(now.rush * 50) : now.party || seconds === 0 ? 60 : 60 - seconds;

  useEffect(() => {
    if (now && !now.party && now.rush === undefined && now.left % 60 === 0) {
      sky.current?.closest(".ny__scene")?.dispatchEvent(new Event("ny:minute"));
    }
  }, [now]);

  return (
    <div className="ny__stage" data-ready={now ? "" : undefined} data-party={now?.party ? "" : undefined}>
      <Clouds />
      <Scene lit={lit} sky={sky} />
      <h1 className="ny__title" key={asked ? "asked" : "count"} data-asked={asked ? "" : undefined}>
        {asked && ask ? <Question ask={ask} answer={answer} /> : <Title now={now} />}
      </h1>
      {asked && <Reply answer={answer} onAnswer={reply} />}
      {now && !asked && (
        <div className="ny__clock" role="timer">
          <div className="ny__pair" key={now.party ? "party" : "count"}><Pair now={now} /></div>
          {!now.party && now.left >= 3600 && (
            <p className="ny__seconds"><Digits value={seconds} /><Unit en="seconds" th="วินาที" /></p>
          )}
          {!now.party && now.left < 60 && <p className="ny__seconds"><Unit en="seconds" th="วินาที" /></p>}
        </div>
      )}
    </div>
  );
}
