import gsap from "gsap";
import { useEffect, useRef, useState } from "react";
import { ArrowUpRightIcon as ArrowUpRight } from "@phosphor-icons/react";
import { getCoverSrcSet, getProjectCover, isDesignWork } from "../lib/projectMedia.ts";
import { onPreloaderDone } from "../lib/preloader.ts";
import LogoBlurRow from "./LogoBlurRow.tsx";
import { L, dicts } from "../i18n.ts";
import { defaultProfile, defaultPartners, type DBProfile, type DBProject } from "../lib/portfolioData.ts";

const GREETINGS = [
  { text: "สวัสดี", lang: "th" },
  { text: "Hello", lang: "en" },
  { text: "Hallo", lang: "de" },
  { text: "こんにちは", lang: "ja" },
];

interface Props {
  initialProfile?: DBProfile;
  initialWorks?: DBProject[];
}

export default function HeroMotion({ initialProfile, initialWorks = [] }: Props) {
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

  const shots = initialWorks.filter((w) => !isDesignWork(w) && getProjectCover(w));

  useEffect(() => {
    const mm = gsap.matchMedia(root);
    mm.add("(prefers-reduced-motion: no-preference)", (ctx) => {
      const q = gsap.utils.selector(root);

      // Entrance: the disc and ring open, the character steps up, then the chips pop.
      // The copy itself uses a CSS animation (motion.css) so it is never left hidden
      // if hydration or GSAP is delayed.
      const intro = gsap.timeline({ defaults: { ease: "expo.out", duration: 1.3 }, paused: document.documentElement.hasAttribute("data-boot") })
        .fromTo(q(".art__disc"), { scale: 0.55, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 1.6, ease: "back.out(1.4)" }, 0.1)
        .fromTo(q(".art__ring"), { scale: 0.7, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 1.8 }, 0.25)
        .fromTo(q(".art__shadow"), { scaleX: 0, autoAlpha: 0 }, { scaleX: 1, autoAlpha: 1 }, 0.5)
        .fromTo(q(".art__char"), { y: 110, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 1.5 }, 0.35)
        .fromTo(q(".art__chip, .art__spark"), { scale: 0, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 0.9, ease: "back.out(2)", stagger: 0.1 }, 0.95);
      // `onPreloaderDone` also handles the case where hydration happens after the
      // preloader already fired its event but before `data-boot` is removed.
      const cancelBootWait = intro.paused() ? onPreloaderDone(() => intro.play()) : null;

      // Idle motion: slow orbit, soft float on the chips, a little breathing on the character.
      gsap.to(q(".art__ring-spin"), { rotation: 360, duration: 80, ease: "none", repeat: -1 });
      gsap.to(q(".art__char"), { y: -5, duration: 2.4, ease: "sine.inOut", yoyo: true, repeat: -1, delay: 2.2 });
      q(".art__chip").forEach((el, i) => gsap.to(el, { y: i % 2 ? 9 : -9, duration: 2.6 + i * 0.5, ease: "sine.inOut", yoyo: true, repeat: -1, delay: 2 + i * 0.3 }));
      q(".art__spark").forEach((el, i) => gsap.to(el, { rotation: i % 2 ? -90 : 90, scale: 0.8, duration: 3 + i, ease: "sine.inOut", yoyo: true, repeat: -1, delay: 2 }));

      // Greeting roll.
      const words = q(".hero__word");
      gsap.set(words.slice(1), { yPercent: 110, opacity: 0 });
      let g = 0;
      let greetCall: gsap.core.Tween;
      const roll = () => {
        greetCall?.kill();
        const next = (g + 1) % words.length;
        gsap.to(words[g], { yPercent: -110, duration: 0.9, ease: "expo.inOut", overwrite: true });
        gsap.fromTo(
          words[next],
          { yPercent: 110, opacity: 0 },
          { yPercent: 0, opacity: 1, duration: 0.9, ease: "expo.inOut", overwrite: true }
        );
        g = next;
        greetCall = gsap.delayedCall(2.8, roll);
      };
      greetCall = gsap.delayedCall(2.8, roll);
      skip.current = ctx.add("skip", roll) as unknown as () => void;

      // Depth parallax: each layer follows the pointer by a different amount.
      const layers = [[".art__p1", -10], [".art__p2", 8], [".art__p3", 20]] as const;
      const movers = layers.map(([sel, d]) => ({
        d,
        x: gsap.quickTo(q(sel)[0], "x", { duration: 1, ease: "power3.out" }),
        y: gsap.quickTo(q(sel)[0], "y", { duration: 1, ease: "power3.out" }),
      }));
      const move = (e: PointerEvent) => {
        if (e.pointerType !== "mouse") return;
        const nx = e.clientX / window.innerWidth - 0.5;
        const ny = e.clientY / window.innerHeight - 0.5;
        movers.forEach((m) => { m.x(nx * m.d); m.y(ny * m.d); });
      };
      window.addEventListener("pointermove", move);
      return () => {
        cancelBootWait?.();
        gsap.killTweensOf(roll);
        window.removeEventListener("pointermove", move);
      };
    });
    return () => mm.revert();
  }, []);

  return (
    <section ref={root} className="hero-wrap relative overflow-x-clip pt-28 sm:pt-36">
      <div className="container-apple hero">
        <div className="hero__copy">
          <div data-in>
            <button type="button" onClick={() => skip.current()} aria-label="Hello สวัสดี" className="greet hero__greet">
              {GREETINGS.map((g) => (
                <span key={g.text} lang={g.lang} aria-hidden="true" className="hero__word block whitespace-nowrap">{g.text}</span>
              ))}
            </button>
          </div>
          <h1 data-in>
            <span className="hero__nick"><L en="Guitar" th="กีต้า" /></span>
            <span className="hero__full">
              <L
                en={(profile.personal?.fullName?.[0] || "Phumitch Somsri").split("·")[0].trim()}
                th={(profile.personal?.fullName?.[1] || "ภูมิทัศน์ สมศรี").split("·")[0].trim()}
              />
            </span>
          </h1>
          <div data-in>
            <p className="mt-5 text-pretty text-[17px] text-fg-body">
              <L en={profile.home?.tag1_en || enD.home.tag1} th={profile.home?.tag1_th || thD.home.tag1} />
            </p>
            <div className="hero__actions">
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

        <div className="art" aria-hidden="true">
          <div className="art__p1">
            <div className="art__ring"><div className="art__ring-spin" /></div>
            <div className="art__disc" />
          </div>
          <span className="art__shadow" />
          <div className="art__p2">
            <img src="/phumitch-character.svg" alt="" width={1024} height={1536} className="art__char" decoding="async" />
          </div>
          <div className="art__p3">
            <span className="art__chip" style={{ left: "0%", top: "24%" }}><i />Full-stack</span>
            <span className="art__chip" style={{ right: "-2%", top: "42%" }}><i />Discord Bot</span>
            <span className="art__chip" style={{ left: "3%", bottom: "24%" }}><i />Vibe Coding</span>
            <svg className="art__spark" style={{ right: "12%", top: "6%", width: 34 }} viewBox="0 0 24 24"><path fill="#2740e8" d="M12 0c.8 7.2 4.8 11.2 12 12-7.2.8-11.2 4.8-12 12-.8-7.2-4.8-11.2-12-12C7.2 11.2 11.2 7.2 12 0Z" /></svg>
            <svg className="art__spark" style={{ left: "14%", top: "8%", width: 20 }} viewBox="0 0 24 24"><path fill="none" stroke="#2740e8" strokeWidth="2" d="M12 1c.8 7.2 4.8 11.2 11 11-6.2.8-10.2 4.8-11 11-.8-6.2-4.8-10.2-11-11C7.2 12.2 11.2 8.2 12 1Z" /></svg>
          </div>
        </div>
      </div>

      <div data-in className="container-apple mt-12 flex flex-col items-center border-y border-line py-6">
        <p className="text-[13px] text-fg-dim">
          <L en={enD.home.agents} th={thD.home.agents} />
        </p>
        <LogoBlurRow
          logos={profile.partners && profile.partners.length > 0 ? profile.partners : defaultPartners}
          desktopCount={4}
          mobileCount={2}
          interval={2.8}
          stagger={140}
        />
      </div>
    </section>
  );
}
