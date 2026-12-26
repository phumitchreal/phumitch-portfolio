import { useEffect, useRef, useState, type CSSProperties } from "react";
import { ArrowUpRightIcon as ArrowUpRight } from "@phosphor-icons/react";
import { L, dicts } from "../i18n.ts";
import { onScrollFrame, span } from "../lib/scrollScene.ts";
import { defaultProfile, type DBProfile } from "../lib/portfolioData.ts";

interface HomeAboutShowcaseProps {
  initialProfile?: DBProfile;
}

export default function HomeAboutShowcase({ initialProfile }: HomeAboutShowcaseProps) {
  const [profile, setProfile] = useState<DBProfile>(initialProfile || defaultProfile);
  const grid = useRef<HTMLDivElement>(null);
  const { en, th } = dicts;

  useEffect(() => {
    // 1. Fetch live profile on mount to guarantee fresh DB state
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
          });
        }
      } catch (e) {
        console.warn("Failed to load live profile from Supabase:", e);
      }
    };

    void fetchLiveProfile();

    // 2. Subscribe to Supabase Realtime changes (lazily — the client is large)
    let cancelled = false;
    let supabase: any;
    let channel: any;
    void import("../db/supabase.js").then(({ supabase: s }) => {
      if (cancelled) return;
      supabase = s;
      channel = s
        .channel("home-about-profile-sync")
        .on(
          "postgres_changes",
          { event: "*", schema: "public", table: "portfolio_profile" },
          (payload) => {
            if (payload.new && (payload.new as any).data) {
              const fresh = (payload.new as any).data;
              setProfile({
                ...defaultProfile,
                ...fresh,
                personal: { ...defaultProfile.personal, ...(fresh.personal || {}) },
                home: { ...defaultProfile.home, ...(fresh.home || {}) },
                about: { ...defaultProfile.about, ...(fresh.about || {}) },
              });
            }
          }
        )
        .subscribe();
    });

    return () => {
      cancelled = true;
      if (supabase && channel) supabase.removeChannel(channel);
    };
  }, []);

  const facts = [
    {
      en: [en.personal.status[0], profile.personal.status?.[0] || en.personal.status[1]],
      th: [th.personal.status[0], profile.personal.status?.[1] || th.personal.status[1]],
    },
    {
      en: [en.personal.location[0], profile.personal.location[0]],
      th: [th.personal.location[0], profile.personal.location[1]],
    },
    {
      en: [en.personal.education[0], profile.personal.education[0]],
      th: [th.personal.education[0], profile.personal.education[1]],
    },
    {
      en: [en.personal.nickname[0], profile.personal.nickname[0]],
      th: [th.personal.nickname[0], profile.personal.nickname[1]],
    },
  ];

  // Tiles start at different depths and settle into the grid as it scrolls in.
  useEffect(
    () =>
      onScrollFrame(() => {
        const el = grid.current;
        if (!el) return;
        const vh = window.innerHeight;
        const p = span(el.getBoundingClientRect().top, vh, vh * 0.25);
        el.style.setProperty("--settle", (1 - Math.pow(1 - p, 3)).toFixed(4));
      }),
    []
  );

  const drop = (px: number) => ({ "--drop": px }) as CSSProperties;
  const skills = profile.what_i_do.slice(0, 3).map((item) => {
    const [enTitle, ...enRest] = item.en.split(" · ");
    const [thTitle, ...thRest] = item.th.split(" · ");
    return { title: { en: enTitle, th: thTitle }, list: { en: enRest.join(", "), th: thRest.join(", ") } };
  });

  return (
    <section id="about" className="bento-section" data-no-reveal>
      <div className="container-apple">
        <h2 className="bento__title">
          <L en="Get to know me" th="รู้จักผมให้มากขึ้น" />
        </h2>

        <div ref={grid} className="bento">
          <div className="tile tile--photo" style={drop(60)}>
            <img
              src={profile.about?.photo_url || "/about-photo.avif"}
              alt={`${profile.personal.fullName[1]} (${profile.personal.nickname[1]}) — ${profile.personal.fullName[0]}`}
              loading="lazy"
            />
            <p className="tile__caption text-[1.375rem] font-extrabold text-fg">
              <L en={en.about.title1} th={th.about.title1} />
            </p>
          </div>

          {skills.map((skill, i) => (
            <div key={i} className={`tile ${i === 0 ? "tile--wide" : ""}`} style={drop([180, 280, 420][i])}>
              <h3 className="tile__label"><L en={skill.title.en} th={skill.title.th} /></h3>
              <p className="tile__big"><L en={skill.list.en} th={skill.list.th} /></p>
            </div>
          ))}

          <div className="tile tile--wide" style={drop(240)}>
            <dl className="facts">
              {facts.map((f, i) => (
                <div key={i}>
                  <dt><L en={f.en[0]} th={f.th[0]} /></dt>
                  <dd><L en={f.en[1]} th={f.th[1]} /></dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="tile tile--wide" style={drop(380)}>
            <h3 className="tile__label"><L en={en.contactTitle} th={th.contactTitle} /></h3>
            <div className="socials">
              {profile.socials.map((s) => (
                <a key={s.label} href={s.href} target="_blank" rel="noopener">
                  {s.label}
                  <ArrowUpRight size={16} />
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="bento__more">
          <a href="/about" className="btn-primary">
            <L en="More about me" th="เกี่ยวกับผมเพิ่มเติม" />
            <ArrowUpRight size={16} />
          </a>
        </div>
      </div>
    </section>
  );
}
