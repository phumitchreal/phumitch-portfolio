/**
 * SVG fireworks. Each shell is a handful of <path> elements redrawn per frame:
 * one path holds every trail of a layer, so a full sky stays under ~40 nodes.
 * Coordinates are the units of the SVG the engine is mounted in.
 */

const NS = "http://www.w3.org/2000/svg";

export const SPARKS = ["gold", "ivory", "coral", "ice"] as const;
export type Spark = (typeof SPARKS)[number];
export type ShellKind = "peony" | "willow" | "heart";

type Star = { dx: number; dy: number; twinkle: number };
type Layer = { stars: Star[]; radius: number; bloom: SVGPathElement; trail: SVGPathElement; core: SVGPathElement; heads: SVGPathElement };
type Shell = {
  kind: ShellKind;
  x: number;
  y: number;
  fromX: number;
  fromY: number;
  born: number;
  radius: number;
  group: SVGGElement;
  rise: SVGPathElement;
  flash: SVGCircleElement;
  layers: Layer[];
};

export type LaunchOptions = {
  x: number;
  y: number;
  kind?: ShellKind;
  color?: Spark;
  radius?: number;
  fromX?: number;
  fromY?: number;
  /** Seconds to wait before the rocket leaves the ground. */
  delay?: number;
};

const RISE = 0.85;
const SPEC = {
  peony: { life: 2.9, tail: 0.42, drag: 2.3, gravity: 24, stars: 120 },
  willow: { life: 4.2, tail: 1.05, drag: 1.7, gravity: 26, stars: 120 },
  heart: { life: 4.6, tail: 0.3, drag: 2.1, gravity: 7, stars: 96 },
} as const;

const n = (value: number) => value.toFixed(1);

function path(parent: SVGElement, color: string, width: number) {
  const el = document.createElementNS(NS, "path");
  el.setAttribute("fill", "none");
  el.setAttribute("stroke-linecap", "round");
  el.setAttribute("stroke-width", String(width));
  el.style.stroke = `var(--ny-${color})`;
  parent.appendChild(el);
  return el;
}

/** Even directions over a sphere, flattened: denser at the rim, like a real shell. */
function sphere(count: number): Star[] {
  const turn = Math.random() * Math.PI * 2;
  return Array.from({ length: count }, (_, i) => {
    const z = 1 - (2 * (i + 0.5)) / count;
    const ring = Math.sqrt(1 - z * z);
    const angle = turn + i * 2.399963;
    const speed = 0.8 + Math.random() * 0.26;
    return { dx: Math.cos(angle) * ring * speed, dy: Math.sin(angle) * ring * speed, twinkle: Math.random() * 6 };
  });
}

/** Directions along a heart outline, so the shell opens as one. */
function heart(count: number): Star[] {
  return Array.from({ length: count }, (_, i) => {
    const t = (i / count) * Math.PI * 2;
    const speed = 0.98 + Math.random() * 0.04;
    return {
      dx: ((16 * Math.sin(t) ** 3) / 16) * speed,
      dy: (-(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 16) * speed,
      twinkle: Math.random() * 6,
    };
  });
}

export class Fireworks {
  private shells: Shell[] = [];
  private frame = 0;
  /** Smoothed milliseconds per frame; slow devices get lighter shells. */
  private pace = 16;
  private last = 0;

  constructor(private readonly root: SVGGElement) {}

  get count() {
    return this.shells.length;
  }

  launch({ x, y, kind = "peony", color = "gold", radius = 240, fromX = x * 0.9, fromY = 1000, delay = 0 }: LaunchOptions) {
    const group = document.createElementNS(NS, "g");
    const flash = document.createElementNS(NS, "circle");
    flash.setAttribute("cx", n(x));
    flash.setAttribute("cy", n(y));
    flash.setAttribute("r", n(radius * 2.1));
    flash.setAttribute("fill", `url(#ny-flash-${color})`);
    flash.setAttribute("opacity", "0");
    group.appendChild(flash);

    const density = this.pace > 26 ? 0.5 : 1;
    const layer = (tint: Spark, reach: number, stars: number): Layer => ({
      stars: kind === "heart" ? heart(stars) : sphere(Math.round(stars * density)),
      radius: reach,
      bloom: path(group, tint, 13),
      trail: path(group, tint, 1.8),
      core: path(group, tint, 3),
      heads: path(group, "ivory", 4.4),
    });
    const layers = [layer(color, radius, SPEC[kind].stars)];
    if (kind === "peony") layers.push(layer(color === "ivory" ? "gold" : "ivory", radius * 0.5, 40));
    if (kind === "heart") layers.push(layer("ivory", radius * 0.62, 56));

    this.shells.push({
      kind, x, y, fromX, fromY, radius, group, flash, layers,
      born: performance.now() / 1000 + delay,
      rise: path(group, "ivory", 3.4),
    });
    this.root.appendChild(group);
  }

  /** One frozen frame, for visitors who prefer reduced motion. */
  still(shells: LaunchOptions[]) {
    this.clear();
    shells.forEach((shell) => this.launch(shell));
    this.shells.forEach((shell) => this.draw(shell, RISE + (shell.kind === "peony" ? 0.8 : 1.7)));
  }

  start() {
    if (this.frame) return;
    this.last = 0;
    const loop = (ms: number) => {
      if (this.last) this.pace += (Math.min(100, ms - this.last) - this.pace) * 0.05;
      this.last = ms;
      const now = ms / 1000;
      this.shells = this.shells.filter((shell) => {
        const alive = this.draw(shell, now - shell.born);
        if (!alive) shell.group.remove();
        return alive;
      });
      this.frame = requestAnimationFrame(loop);
    };
    this.frame = requestAnimationFrame(loop);
  }

  stop() {
    cancelAnimationFrame(this.frame);
    this.frame = 0;
  }

  clear() {
    this.shells.forEach((shell) => shell.group.remove());
    this.shells = [];
  }

  private draw(shell: Shell, age: number): boolean {
    if (age < 0) return true;

    if (age < RISE) {
      const at = (p: number) => {
        const eased = 1 - (1 - Math.max(0, p)) ** 2.4;
        return `${n(shell.fromX + (shell.x - shell.fromX) * eased)} ${n(shell.fromY + (shell.y - shell.fromY) * eased)}`;
      };
      const p = age / RISE;
      shell.rise.setAttribute("d", `M${at(p - 0.1)}L${at(p)}`);
      shell.rise.setAttribute("opacity", n(0.9 - p * 0.5));
      return true;
    }

    const { life, tail, drag, gravity } = SPEC[shell.kind];
    const t = age - RISE;
    if (t > life) return false;

    shell.rise.setAttribute("opacity", "0");
    shell.flash.setAttribute("opacity", (0.5 * Math.exp(-2.6 * t)).toFixed(3));

    const fade = 1 - (t / life) ** 2;
    const samples = [0, 0.3, 0.6, 0.82, 1].map((s) => {
      const time = Math.max(0, t - tail * (1 - s));
      return { spread: 1 - Math.exp(-drag * time), fall: gravity * time * time };
    });

    for (const layer of shell.layers) {
      let trail = "";
      let core = "";
      let heads = "";
      for (const star of layer.stars) {
        const points = samples.map(
          ({ spread, fall }) => `${n(shell.x + star.dx * layer.radius * spread)} ${n(shell.y + star.dy * layer.radius * spread + fall)}`,
        );
        trail += `M${points.join("L")}`;
        core += `M${points[3]}L${points[4]}`;
        // Heads start to crackle once the shell is past its peak.
        if (t < life * 0.4 || Math.sin(t * 22 + star.twinkle * 9) > 0) heads += `M${points[4]}h0.1`;
      }
      layer.trail.setAttribute("d", trail);
      layer.bloom.setAttribute("d", core);
      layer.core.setAttribute("d", core);
      layer.heads.setAttribute("d", heads);
      layer.bloom.setAttribute("opacity", (fade * 0.16).toFixed(3));
      layer.trail.setAttribute("opacity", (fade * 0.5).toFixed(3));
      layer.core.setAttribute("opacity", (fade * 0.85).toFixed(3));
      layer.heads.setAttribute("opacity", fade.toFixed(3));
    }
    return true;
  }
}
