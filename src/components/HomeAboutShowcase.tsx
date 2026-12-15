import React, { useState, useEffect } from "react";
import { ArrowUpRightIcon as ArrowUpRight } from "@phosphor-icons/react";
import { dicts } from "../i18n.ts";
import { defaultProfile, type DBProfile } from "../lib/portfolioData.ts";

interface HomeAboutShowcaseProps {
  initialProfile?: DBProfile;
}

export default function HomeAboutShowcase({ initialProfile }: HomeAboutShowcaseProps) {
  const [profile, setProfile] = useState<DBProfile>(initialProfile || defaultProfile);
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
      isStatus: true,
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

  return (
    <section id="about" className="pb-16 sm:pb-24" data-no-reveal>
      <div className="container-apple grid gap-8 md:grid-cols-[280px_1fr] md:gap-12">
        <div data-reveal className="mx-auto w-full max-w-[280px] md:self-start">
          <div className="card">
            <div className="shot aspect-[4/5]">
              <img
                src={profile.about?.photo_url || "/about-photo.avif"}
                alt={`${profile.personal.fullName[1]} (${profile.personal.nickname[1]}) — ${profile.personal.fullName[0]}`}
                style={{ objectPosition: "center 30%" }}
                loading="lazy"
              />
            </div>
          </div>
        </div>

        <div data-reveal>
          <h2 className="display">
            <span data-lang="en">{en.about.title1}</span>
            <span data-lang="th">{th.about.title1}</span>
          </h2>
          <p className="mt-3 max-w-[600px] text-[15px] text-fg-body">
            <span data-lang="en">{profile.about?.desc_en || en.about.desc}</span>
            <span data-lang="th">{profile.about?.desc_th || th.about.desc}</span>
          </p>

          <dl className="mt-6 grid grid-cols-2 gap-x-6 border-t border-line">
            {facts.map((f, i) => (
              <div key={i} className="border-b border-line py-3">
                <dt className="text-[13px] text-fg-dim">
                  <span data-lang="en">{f.en[0]}</span>
                  <span data-lang="th">{f.th[0]}</span>
                </dt>
                <dd className="mt-1 text-[14px] font-bold text-fg">
                  <span data-lang="en">{f.en[1]}</span>
                  <span data-lang="th">{f.th[1]}</span>
                </dd>
              </div>
            ))}
          </dl>

          <ul className="mt-6 space-y-3">
            {profile.what_i_do.slice(0, 3).map((item, i) => (
              <li key={i}>
                <p className="text-[14px] font-bold text-fg">
                  <span data-lang="en">{item.en.split(" · ")[0]}</span>
                  <span data-lang="th">{item.th.split(" · ")[0]}</span>
                </p>
                <p className="text-[13px] text-fg-muted">
                  <span data-lang="en">{item.en.split(" · ").slice(1).join(", ")}</span>
                  <span data-lang="th">{item.th.split(" · ").slice(1).join(", ")}</span>
                </p>
              </li>
            ))}
          </ul>

          <div className="mt-6 flex flex-wrap gap-2">
            <a href="/about" className="btn-primary">
              <span data-lang="en">More about me</span>
              <span data-lang="th">เกี่ยวกับผมเพิ่มเติม</span>
              <ArrowUpRight size={16} weight="bold" />
            </a>
            {profile.socials.map((s) => (
              <a key={s.label} href={s.href} target="_blank" rel="noopener" className="btn-ghost">
                {s.label}
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
