/**
 * Phra Pathom Chedi (Nakhon Pathom) as 60 courses of masonry, one per second.
 * Drawn in a 1000-unit-tall space: x = 0 is the axis, y = 0 the tip, y = 1000 the ground.
 */

type Course = { bottom: number; top: number; wBottom: number; wTop: number; bulge: number; flood: number; shade: number; tiled: boolean };
/** Light on a tier: how strongly the lamps at its foot reach, how dark it gets under the tier above. */
type Light = { flood: [number, number]; shade: [number, number]; tiled?: boolean };

export type CourseArt = {
  d: string;
  /** Upper lip, where the lamps catch the edge. */
  lip: string;
  /** Centre line, stroked with dashes to read as glazed tiles. */
  middle: string;
  height: number;
  flood: number;
  shade: number;
  tiled: boolean;
};

const n = (value: number) => value.toFixed(1);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Rings higher above eye level arc more. */
const sag = (width: number, y: number) => width * 0.17 * ((1000 - y) / 1000);

/** Bell outline, bottom to top: [height 0–1, half width]. */
const BELL: [number, number][] = [
  [0, 330], [0.08, 306], [0.2, 290], [0.38, 274], [0.55, 248], [0.7, 212], [0.83, 166], [0.93, 122], [1, 92],
];

function bellWidth(u: number) {
  const i = Math.max(0, Math.min(BELL.length - 2, BELL.findIndex(([h]) => h >= u) - 1));
  const at = (k: number) => BELL[Math.max(0, Math.min(BELL.length - 1, k))][1];
  const t = (u - BELL[i][0]) / (BELL[i + 1][0] - BELL[i][0]);
  const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
  return 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3);
}

function build(): Course[] {
  const list: Course[] = [];
  /** `count` equal courses between two heights; `width(t)` gives the half width. */
  const run = (count: number, from: number, to: number, width: (t: number) => number, light: Light, bulge = 0, straight = false) => {
    for (let i = 0; i < count; i++) {
      const t = count === 1 ? 0 : i / (count - 1);
      list.push({
        bottom: lerp(from, to, i / count),
        top: lerp(from, to, (i + 1) / count),
        wBottom: width(i / count),
        wTop: width(straight ? i / count : (i + 1) / count),
        bulge,
        flood: lerp(light.flood[0], light.flood[1], Math.sqrt(t)),
        shade: lerp(light.shade[0], light.shade[1], t * t),
        tiled: !!light.tiled,
      });
    }
  };
  run(2, 1000, 948, () => 478, { flood: [0.5, 0.2], shade: [0, 0.15] }, 0, true); // lower terrace
  run(2, 948, 904, () => 428, { flood: [0.5, 0.2], shade: [0.1, 0.2] }, 0, true); // upper terrace
  run(2, 904, 872, () => 384, { flood: [0.3, 0.1], shade: [0.2, 0.45] }, 0, true); // cloister wall
  run(8, 872, 780, (t) => lerp(366, 326, t), { flood: [0.9, 0.5], shade: [0, 0.3] }, 7, true); // lotus mouldings
  run(22, 780, 462, bellWidth, { flood: [1, 0], shade: [0, 0.48], tiled: true }); // bell
  run(3, 462, 418, () => 84, { flood: [0.9, 0.5], shade: [0, 0.1] }, 0, true); // square throne
  run(1, 418, 400, () => 58, { flood: [0, 0], shade: [0.6, 0.6] }, 0, true); // colonnade
  run(17, 400, 122, (t) => lerp(66, 15, t ** 0.92), { flood: [0.85, 0.1], shade: [0, 0.4] }, 5, true); // ringed spire
  run(2, 122, 78, (t) => lerp(12, 16, t), { flood: [1, 1], shade: [0, 0] }, 3); // crown
  run(1, 78, 0, (t) => lerp(9, 0.6, t), { flood: [1, 1], shade: [0, 0] }); // needle
  return list;
}

export const COURSES: CourseArt[] = build().map(({ bottom, top, wBottom, wTop, bulge, flood, shade, tiled }) => {
  const mid = (bottom + top) / 2;
  const side = (Math.max(wBottom, wTop) + bulge * 2);
  const right = bulge ? `Q${n(side)} ${n(mid)} ${n(wTop)} ${n(top)}` : `L${n(wTop)} ${n(top)}`;
  const left = bulge ? `Q${n(-side)} ${n(mid)} ${n(-wBottom)} ${n(bottom)}` : `L${n(-wBottom)} ${n(bottom)}`;
  const d =
    `M${n(-wBottom)} ${n(bottom)}Q0 ${n(bottom - 2 * sag(wBottom, bottom))} ${n(wBottom)} ${n(bottom)}` +
    `${right}Q0 ${n(top - 2 * sag(wTop, top))} ${n(-wTop)} ${n(top)}${left}Z`;
  const arc = (w: number, y: number) => `M${n(-w)} ${n(y)}Q0 ${n(y - 2 * sag(w, y))} ${n(w)} ${n(y)}`;
  return {
    d,
    lip: arc(wTop * 0.94, top + 2),
    middle: arc((wBottom + wTop) / 2, mid),
    height: bottom - top,
    flood: +flood.toFixed(2),
    shade: +shade.toFixed(2),
    tiled,
  };
});

/** Lamp-lit arches wrapped around a terrace, narrowing toward the edges. */
export function arches(count: number, halfWidth: number, y: number, height: number): string {
  let d = "";
  for (let i = 0; i < count; i++) {
    const angle = ((i + 0.5) / count - 0.5) * Math.PI * 0.94;
    const x = Math.sin(angle) * halfWidth;
    const w = Math.max(1.2, (halfWidth / count) * 0.62 * Math.cos(angle));
    const base = y - sag(halfWidth, y) * Math.cos(angle) ** 2;
    d += `M${n(x - w)} ${n(base)}v${n(-height + w)}Q${n(x)} ${n(base - height - w * 0.7)} ${n(x + w)} ${n(base - height + w)}V${n(base)}Z`;
  }
  return d;
}

/** Repeatable pseudo-random numbers, so server and client draw the same scene. */
export function seeded(seed: number) {
  let state = seed;
  return () => {
    state = (state * 16807) % 2147483647;
    return state / 2147483647;
  };
}

/** Tree canopy along the horizon, parted in the middle for the chedi. */
export const TREES: string = (() => {
  const random = seeded(77);
  let d = "M-3000 1010L-3000 950";
  let lastX = -3000;
  let lastY = 950;
  while (lastX < 3000) {
    const x = lastX + 9 + random() * 17;
    const away = Math.min(1, Math.max(0, (Math.abs(x) - 380) / 520));
    const crowns = Math.abs(Math.sin(x / 61 + Math.sin(x / 140) * 2)) * 34 + Math.sin(x / 260) * 16;
    const y = 996 - away * (34 + crowns + random() * 9) - random() * 4;
    // Small leafy lobes riding on the larger crowns.
    d += `Q${n((lastX + x) / 2)} ${n(Math.min(lastY, y) - 9)} ${n(x)} ${n(y)}`;
    lastX = x;
    lastY = y;
  }
  return `${d}V1010Z`;
})();

/** Temple-fair light strings, hung from the throne down to the grounds: [end x, end y, slack]. */
const STRINGS: [number, number, number][] = [
  [250, 900, 40], [440, 940, 90], [700, 950, 150], [1040, 940, 210], [1500, 930, 260],
];
export const GARLANDS: string[] = STRINGS.flatMap(([x, y, slack]) =>
  [-1, 1].map((side) => `M${side * 40} 400Q${n(side * x * 0.5)} ${n((400 + y) / 2 + slack)} ${side * x} ${y}`),
);

/** Sugar palms: a leaning trunk and a burst of drooping fronds. */
function palm(x: number, height: number, lean: number): string {
  const top = 1000 - height;
  const cx = x + lean;
  let d = `M${n(x - 5)} 1002Q${n(x + lean * 0.2)} ${n(1000 - height * 0.5)} ${n(cx - 2)} ${n(top)}h5Q${n(x + lean * 0.2 + 9)} ${n(1000 - height * 0.5)} ${n(x + 6)} 1002Z`;
  for (let i = 0; i < 11; i++) {
    const angle = Math.PI * (1.12 - (i / 10) * 1.24);
    const reach = height * 0.3 * (0.85 + ((i * 7) % 5) * 0.07);
    const ex = cx + Math.cos(angle) * reach;
    const ey = top - Math.sin(angle) * reach * 0.7 + reach * 0.42;
    const mx = cx + Math.cos(angle) * reach * 0.62;
    const my = top - Math.sin(angle) * reach * 0.95;
    d += `M${n(cx)} ${n(top)}Q${n(mx)} ${n(my - 7)} ${n(ex)} ${n(ey)}Q${n(mx)} ${n(my + 9)} ${n(cx)} ${n(top + 4)}Z`;
  }
  return d;
}
export const PALMS: string = [
  palm(-585, 270, -26), palm(-655, 200, 18), palm(-1010, 300, 30), palm(-1330, 230, -20),
  palm(610, 230, 24), palm(735, 310, -22), palm(1120, 240, 26), palm(1420, 290, -30),
].join("");

/** Smaller stupas and roofs fading into the haze. */
function stupa(x: number, w: number, h: number): string {
  const y = (k: number) => n(1000 - h * k);
  return (
    `M${n(x - w)} 1002V${y(0.12)}H${n(x - w * 0.8)}V${y(0.2)}Q${n(x - w * 0.72)} ${y(0.48)} ${n(x - w * 0.2)} ${y(0.52)}` +
    `L${x} ${y(1)}L${n(x + w * 0.2)} ${y(0.52)}Q${n(x + w * 0.72)} ${y(0.48)} ${n(x + w * 0.8)} ${y(0.2)}V${y(0.12)}H${n(x + w)}V1002Z`
  );
}
export const DISTANCE: string = [
  stupa(-820, 74, 330), stupa(-1180, 100, 420), stupa(-690, 46, 210), stupa(880, 92, 390), stupa(1260, 70, 300), stupa(700, 44, 200),
].join("");

/** Broken horizontal strokes on the wet ground, wider toward the viewer. */
export const RIPPLES: string = (() => {
  const random = seeded(411);
  let d = "";
  for (let i = 0; i < 230; i++) {
    const depth = random() ** 1.3;
    const y = 1012 + depth * 330;
    const x = (random() - 0.5) * 3200;
    const w = (14 + random() * 60) * (0.5 + depth * 1.6);
    d += `M${n(x)} ${n(y)}q${n(w / 2)} ${n(-2 - depth * 3)} ${n(w)} 0`;
  }
  return d;
})();
