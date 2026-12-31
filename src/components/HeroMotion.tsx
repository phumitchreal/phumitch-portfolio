import gsap from "gsap";
import { Fragment, useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { ArrowUpRightIcon as ArrowUpRight } from "@phosphor-icons/react";
import HeroCrew from "./HeroCrew.tsx";
import { onScrollFrame, span } from "../lib/scrollScene.ts";
import { segmentWords } from "../lib/segment.ts";
import { L, dicts } from "../i18n.ts";
import { defaultProfile, type DBProfile } from "../lib/portfolioData.ts";

const GREETINGS = [
  { text: "สวัสดี", lang: "th" },
  { text: "Hello", lang: "en" },
  { text: "Hallo", lang: "de" },
  { text: "こんにちは", lang: "ja" },
];

interface Props {
  initialProfile?: DBProfile;
  /** The about text, split into words at build time so server and browser markup match. */
  statement: { en: string[]; th: string[] };
}

/** Where the middle of the shirt sits inside the character image. */
const CHEST_Y = 0.33;
/** Share of the character's height the close-up canvas covers; matches .film__close-up. */
const CLOSE_UP = 0.76;

function Statement({ words, lang }: { words: string[]; lang: "en" | "th" }) {
  return (
    <span data-lang={lang} style={{ "--n": words.length } as CSSProperties}>
      {words.map((word, i) => (
        <Fragment key={i}>
          <span className="film__word" style={{ "--i": i } as CSSProperties}>{word.trimEnd()}</span>
          {/* Words never break inside, so the line-break points have to sit between them. */}
          {/\s$/.test(word) ? " " : <wbr />}
        </Fragment>
      ))}
    </span>
  );
}

export default function HeroMotion({ initialProfile, statement }: Props) {
  const { en: enD, th: thD } = dicts;
  const root = useRef<HTMLElement>(null);
  const skip = useRef<() => void>(() => {});
  const [profile, setProfile] = useState<DBProfile>(initialProfile || defaultProfile);

  const fetchLiveProfile = async () => {
    try {
      const { supabase } = await import("../db/supabase.js");
      const { data, error } = await supabase
        .from("portfolio_profile")
        .select("data")
        .eq("id", "main")
        .maybeSingle();

      if (!error && data && data.data) {
        setProfile({
          ...defaultProfile,
          ...data.data,
          personal: { ...defaultProfile.personal, ...(data.data.personal || {}) },
          home: { ...defaultProfile.home, ...(data.data.home || {}) },
          about: { ...defaultProfile.about, ...(data.data.about || {}) },
          partners: data.data.partners || defaultProfile.partners,
        });
      }
    } catch (err) {
      console.error("Error fetching live profile in hero:", err);
    }
  };

  useEffect(() => {
    void fetchLiveProfile();

    let cancelled = false;
    let supabase: any;
    let channel: any;
    void import("../db/supabase.js").then(({ supabase: s }) => {
      if (cancelled) return;
      supabase = s;
      channel = s
        .channel("home-profile-realtime")
        .on(
          "postgres_changes",
          { event: "*", schema: "public", table: "portfolio_profile" },
          () => {
            void fetchLiveProfile();
          }
        )
        .subscribe();
    });

    return () => {
      cancelled = true;
      if (supabase && channel) supabase.removeChannel(channel);
    };
  }, []);

  const aboutEn = profile.about?.desc_en || enD.about.desc;
  const aboutTh = profile.about?.desc_th || thD.about.desc;
  // Other islands may add to the hero (LyricsBackdrop.tsx), but only once React owns this markup.
  useEffect(() => {
    root.current?.setAttribute("data-live", "");
    window.dispatchEvent(new CustomEvent("crinoid:hero-live"));
  }, []);

  const words = useMemo(
    () => ({
      en: statement.en.join("") === aboutEn ? statement.en : segmentWords(aboutEn, "en"),
      th: statement.th.join("") === aboutTh ? statement.th : segmentWords(aboutTh, "th"),
    }),
    [statement, aboutEn, aboutTh]
  );

  // Scaling the SVG itself is either blurry (cached) or slow (redrawn every frame), so
  // draw it once onto a large canvas and let the GPU scale that during the zoom.
  useEffect(() => {
    const canvas = root.current?.querySelector<HTMLCanvasElement>(".film__close-up");
    if (!canvas || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let live = true;
    const art = new Image();
    art.src = "/character.svg";
    void art.decode().then(() => {
      const ctx = live ? canvas.getContext("2d") : null;
      if (!ctx) return;
      const large = window.innerWidth >= 900 && window.devicePixelRatio > 1.25;
      canvas.height = large ? 6144 : 4096;
      const full = canvas.height / CLOSE_UP;
      canvas.width = Math.round((full * art.naturalWidth) / art.naturalHeight);
      ctx.drawImage(art, 0, 0, canvas.width, full);
      canvas.dataset.ready = "";
    }).catch(() => {}); // The plain image keeps working without it.
    return () => { live = false; };
  }, []);

  // The film: fly into the shirt until it fills the screen, then light the statement.
  useEffect(() => {
    const el = root.current;
    const actor = el?.querySelector<HTMLElement>(".film__actor");
    const closeUp = el?.querySelector<HTMLElement>(".film__close-up");
    if (!el || !actor) return;
    return onScrollFrame(() => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const distance = el.offsetHeight - vh;
      const p = distance > 0 ? span(-el.getBoundingClientRect().top, 0, distance) : 0;
      const zoom = span(p, 0, 0.45);
      const eased = zoom * zoom * (3 - 2 * zoom);
      // Big enough for the plain part of the shirt to cover the viewport.
      const h = actor.offsetHeight;
      const full = Math.max(vw / (h * 0.15), vh / (h * 0.3)) * 1.1;
      const set = (name: string, value: number) => el.style.setProperty(name, value.toFixed(4));
      set("--zoom", eased);
      const scale = Math.pow(full, eased);
      set("--scale", scale);
      set("--lift", eased * (vh / 2 - (actor.offsetTop + h * CHEST_Y)));
      set("--copy", 1 - span(p, 0.01, 0.08));
      set("--ink", span(p, 0.32, 0.43));
      set("--say-in", span(p, 0.42, 0.48));
      set("--say", span(p, 0.46, 0.9));
      el.toggleAttribute("data-inside", p > 0.08);
      el.toggleAttribute("data-close", scale > 1.2 && closeUp?.dataset.ready !== undefined);
      el.toggleAttribute("data-black", p >= 0.43);
    });
  }, []);

  useEffect(() => {
    const mm = gsap.matchMedia(root);
    mm.add("(prefers-reduced-motion: no-preference)", (ctx) => {
      const q = gsap.utils.selector(root);

      // Greeting roll.
      const greetings = q(".hero__word");
      gsap.set(greetings.slice(1), { yPercent: 110, opacity: 0 });
      let g = 0;
      let greetCall: gsap.core.Tween;
      const roll = () => {
        greetCall?.kill();
        const next = (g + 1) % greetings.length;
        gsap.to(greetings[g], { yPercent: -110, duration: 0.9, ease: "expo.inOut", overwrite: true });
        gsap.fromTo(
          greetings[next],
          { yPercent: 110, opacity: 0 },
          { yPercent: 0, opacity: 1, duration: 0.9, ease: "expo.inOut", overwrite: true }
        );
        g = next;
        greetCall = gsap.delayedCall(2.8, roll);
      };
      greetCall = gsap.delayedCall(2.8, roll);
      skip.current = ctx.add("skip", roll) as unknown as () => void;

      // Depth: the letters and the character follow the pointer in opposite directions.
      const movers = ([[".film__title-drift", -22], [".film__actor-drift", 12]] as const).map(([sel, d]) => ({
        d,
        x: gsap.quickTo(q(sel)[0], "x", { duration: 1.2, ease: "power3.out" }),
        y: gsap.quickTo(q(sel)[0], "y", { duration: 1.2, ease: "power3.out" }),
      }));
      const move = (e: PointerEvent) => {
        if (e.pointerType !== "mouse") return;
        const nx = e.clientX / window.innerWidth - 0.5;
        const ny = e.clientY / window.innerHeight - 0.5;
        movers.forEach((m) => { m.x(nx * m.d); m.y(ny * m.d * 0.5); });
      };
      window.addEventListener("pointermove", move);
      return () => window.removeEventListener("pointermove", move);
    });
    return () => mm.revert();
  }, []);

  return (
    <section ref={root} className="hero-wrap film" data-no-reveal>
      <div className="film__stage">
        <div className="film__hero">
          <div className="film__glow" aria-hidden="true" />

          <div className="film__title-drift" aria-hidden="true">
            <div className="film__title">
              <span className="film__half film__half--l"><span className="film__rise"><L en="Gui" th="กี" /></span></span>
              <span className="film__half film__half--r"><span className="film__rise"><L en="tar" th="ต้า" /></span></span>
            </div>
          </div>

          <div className="film__actor" aria-hidden="true">
            <div className="film__actor-drift">
              <div className="film__actor-in">
                <img
                  src="/character.svg"
                  alt=""
                  width={461}
                  height={1512}
                  fetchPriority="high"
                  className="film__char"
                />
                <canvas className="film__close-up" />
              </div>
            </div>
          </div>

          <div className="film__copy container-apple">
            <div className="film__intro">
              <button type="button" onClick={() => skip.current()} aria-label="Hello สวัสดี" className="greet film__greet">
                {GREETINGS.map((g) => (
                  <span key={g.text} lang={g.lang} aria-hidden="true" className="hero__word block whitespace-nowrap">{g.text}</span>
                ))}
              </button>
              <h1 className="film__name">
                <span className="sr-only"><L en="Guitar · " th="กีต้า · " /></span>
                <L
                  en={(profile.personal?.fullName?.[0] || "Phumitch Somsri").split("·")[0].trim()}
                  th={(profile.personal?.fullName?.[1] || "ภูมิทัศน์ สมศรี").split("·")[0].trim()}
                />
              </h1>
              <p className="film__tag">
                <L en={profile.home?.tag1_en || enD.home.tag1} th={profile.home?.tag1_th || thD.home.tag1} />
              </p>
            </div>
            <div className="film__side">
              <HeroCrew partners={profile.partners} />
              <div className="film__actions">
                <a href="/portfolio" className="btn-primary">
                  <L en="See my work" th="ดูผลงาน" />
                  <ArrowUpRight size={16} weight="bold" />
                </a>
                <a href="/about" className="btn-ghost">
                  <L en="About me" th="เกี่ยวกับผม" />
                </a>
              </div>
            </div>
          </div>
        </div>

        <div className="film__ink" aria-hidden="true" />
        <div className="film__say">
          <p className="film__statement">
            <Statement words={words.en} lang="en" />
            <Statement words={words.th} lang="th" />
          </p>
        </div>
      </div>
    </section>
  );
}
