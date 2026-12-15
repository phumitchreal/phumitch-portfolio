import React, { useState, useEffect } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRightIcon as ArrowUpRight } from "@phosphor-icons/react/dist/csr/ArrowUpRight";
import { CakeIcon as Cake } from "@phosphor-icons/react/dist/csr/Cake";
import { CodeIcon as Code } from "@phosphor-icons/react/dist/csr/Code";
import { EnvelopeSimpleIcon as EnvelopeSimple } from "@phosphor-icons/react/dist/csr/EnvelopeSimple";
import { GlobeSimpleIcon as GlobeSimple } from "@phosphor-icons/react/dist/csr/GlobeSimple";
import { GraduationCapIcon as GraduationCap } from "@phosphor-icons/react/dist/csr/GraduationCap";
import { HeartIcon as Heart } from "@phosphor-icons/react/dist/csr/Heart";
import { LightningIcon as Lightning } from "@phosphor-icons/react/dist/csr/Lightning";
import { MapPinIcon as MapPin } from "@phosphor-icons/react/dist/csr/MapPin";
import { RobotIcon as Robot } from "@phosphor-icons/react/dist/csr/Robot";
import { SquaresFourIcon as SquaresFour } from "@phosphor-icons/react/dist/csr/SquaresFour";
import { StackIcon as Stack } from "@phosphor-icons/react/dist/csr/Stack";
import { TagIcon as Tag } from "@phosphor-icons/react/dist/csr/Tag";
import { UserIcon as User } from "@phosphor-icons/react/dist/csr/User";
import { WrenchIcon as Wrench } from "@phosphor-icons/react/dist/csr/Wrench";

/** Any Phosphor icon component — keeps section/prop types readable. */
type UIcon = React.ComponentType<{
  size?: number | string;
  weight?: "thin" | "light" | "regular" | "bold" | "fill" | "duotone";
  className?: string;
}>;
import TheAstro from "@thesvg/react/astro";
import TheClaude from "@thesvg/react/claude";
import TheCursor from "@thesvg/react/cursor";
import TheDirectAdmin from "@thesvg/react/directadmin-badge";
import TheCopilot from "@thesvg/react/github-copilot";
import TheAntigravity from "@thesvg/react/google-antigravity";
import TheJavascript from "@thesvg/react/javascript";
import TheNext from "@thesvg/react/nextdotjs";
import TheNode from "@thesvg/react/nodedotjs";
import ThePython from "@thesvg/react/python";
import TheReact from "@thesvg/react/react";
import TheTailwind from "@thesvg/react/tailwindcss";
import TheTypescript from "@thesvg/react/typescript";
import LogoBlurRow from "./LogoBlurRow.tsx";
import { L, dicts } from "../i18n.ts";
import { revealProps } from "../lib/motion.ts";
import { defaultProfile, type DBProfile } from "../lib/portfolioData.ts";

function SectionHeader({ icon, title }: { icon: UIcon; title: React.ReactNode }) {
  const IconCmp = icon;
  return (
    <div className="flex items-center gap-2">
      <span className="text-fg-dim">
        <IconCmp size={16} weight="regular" />
      </span>
      <h2 className="text-[15px] font-semibold tracking-[-0.01em] text-fg">{title}</h2>
    </div>
  );
}

const personal: [keyof typeof dicts.en.personal, UIcon][] = [
  ["fullName", User],
  ["nickname", Tag],
  ["birthday", Cake],
  ["location", MapPin],
  ["status", Heart],
  ["education", GraduationCap],
];

const workIcons = [Code, Robot, Stack] as const;

type BrandIcon = React.ComponentType<{ className?: string }>;

const stacks: [keyof typeof dicts.en.toolkit, [string, BrandIcon][], UIcon][] = [
  [
    "languages",
    [
      ["TypeScript", TheTypescript],
      ["JavaScript", TheJavascript],
      ["Python", ThePython],
    ],
    Code,
  ],
  [
    "frameworks",
    [
      ["Next.js", TheNext],
      ["React", TheReact],
      ["Astro", TheAstro],
      ["Tailwind", TheTailwind],
      ["Node.js", TheNode],
    ],
    SquaresFour,
  ],
  [
    "tools",
    [
      ["Cursor", TheCursor],
      ["Claude", TheClaude],
      ["Copilot", TheCopilot],
      ["Antigravity", TheAntigravity],
      ["DirectAdmin", TheDirectAdmin],
    ],
    Wrench,
  ],
];

function GithubIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
    </svg>
  );
}

function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
    </svg>
  );
}

function DiscordIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994.021-.041.001-.09-.041-.106a13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.061 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z" />
    </svg>
  );
}



export default function AboutPage({ profile = defaultProfile }: { profile?: DBProfile }) {
  const [liveProfile, setLiveProfile] = useState<DBProfile>(profile);
  const { en: enD, th: thD } = dicts;
  const reduced = !!useReducedMotion();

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
          setLiveProfile({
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

    // 2. Subscribe to realtime profile updates (lazily — the client is large)
    let cancelled = false;
    let supabase: any;
    let channel: any;
    void import("../db/supabase.js").then(({ supabase: s }) => {
      if (cancelled) return;
      supabase = s;
      channel = s
        .channel("about-page-profile-sync")
        .on(
          "postgres_changes",
          { event: "*", schema: "public", table: "portfolio_profile" },
          (payload) => {
            if (payload.new && (payload.new as any).data) {
              const fresh = (payload.new as any).data;
              setLiveProfile({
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

  const activeSocials = liveProfile.socials.map((s) => {
    let IconCmp: BrandIcon = GlobeSimple as unknown as BrandIcon;
    const lower = s.label.toLowerCase();
    if (lower.includes("github")) IconCmp = GithubIcon;
    else if (lower.includes("instagram")) IconCmp = InstagramIcon;
    else if (lower.includes("discord")) IconCmp = DiscordIcon;
    return [s.label, s.handle, s.href, IconCmp] as [string, string, string, BrandIcon];
  });

  return (
    <div data-no-reveal>
      {/* Dynamic Header */}
      <header className="flex flex-col items-start gap-6 sm:flex-row sm:items-center sm:gap-7">
        <img
          src={liveProfile.about?.photo_url || "/about-photo.avif"}
          alt={`${liveProfile.personal.fullName[1]} (${liveProfile.personal.nickname[1]}) — ${liveProfile.personal.fullName[0]}`}
          className="h-24 w-24 shrink-0 rounded-full object-cover shadow-[var(--shadow-panel)] ring-1 ring-black/[0.06] sm:h-28 sm:w-28 transition-transform duration-300 hover:scale-105"
          style={{ objectPosition: "center 30%" }}
          loading="eager"
        />
        <div className="min-w-0">
          <p className="eyebrow">
            <span data-lang="en">About</span>
            <span data-lang="th">เกี่ยวกับ</span>
          </p>
          <h1 className="page-title mt-2">
            <span data-lang="en">{liveProfile.personal.fullName[0]}</span>
            <span data-lang="th">{liveProfile.personal.fullName[1]}</span>
          </h1>
          <p className="mt-3 flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center rounded-full bg-accent-soft px-3 py-1 text-[12px] font-medium text-accent">
              <span data-lang="en">Nickname: {liveProfile.personal.nickname[0]}</span>
              <span data-lang="th">ชื่อเล่น: {liveProfile.personal.nickname[1]}</span>
            </span>
            <span className="inline-flex items-center rounded-full bg-mist px-3 py-1 text-[12px] font-medium text-fg-muted ring-1 ring-black/[0.04]">
              <span data-lang="en">Status: {liveProfile.personal.status?.[0] || 'Single'}</span>
              <span data-lang="th">สถานะ: {liveProfile.personal.status?.[1] || 'โสด'}</span>
            </span>
          </p>
        </div>
      </header>

      {/* Dynamic Description Lede */}
      <p className="lede mt-6">
        <span data-lang="en">{liveProfile.about?.desc_en || enD.about.desc}</span>
        <span data-lang="th">{liveProfile.about?.desc_th || thD.about.desc}</span>
      </p>

      <div className="mt-12 space-y-16">
      {/* Personal Info Grid */}
      <motion.section {...revealProps(0, reduced)}>
        <SectionHeader icon={User} title={<L en={enD.personalTitle} th={thD.personalTitle} />} />
        <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {personal.map(([key, IconCmp]) => (
            <div
              key={key}
              className="group flex items-center justify-between gap-4 rounded-2xl bg-mist p-4 transition-all duration-300 hover:bg-mist-strong hover:shadow-[var(--shadow-card)]"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-surface text-fg-dim shadow-[0_1px_3px_rgba(0,0,0,0.06)] ring-1 ring-black/[0.04] transition-all duration-300 group-hover:scale-105 group-hover:text-accent dark:ring-white/[0.08]">
                  <IconCmp size={18} weight="regular" />
                </span>
                <span className="text-[13px] font-medium text-fg-muted transition-colors duration-300 group-hover:text-fg">
                  <L en={enD.personal[key][0]} th={thD.personal[key][0]} />
                </span>
              </div>
              <span className="text-right text-[13px] font-medium text-fg">
                <L en={liveProfile.personal[key]?.[0] || enD.personal[key][1]} th={liveProfile.personal[key]?.[1] || thD.personal[key][1]} />
              </span>
            </div>
          ))}
        </div>
      </motion.section>

      {/* What I Do */}
      <motion.section {...revealProps(1, reduced)}>
        <SectionHeader icon={Lightning} title={<L en={enD.doTitle} th={thD.doTitle} />} />
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
          {liveProfile.what_i_do.map((item, i) => {
            const IconCmp = workIcons[i] || Code;
            return (
              <div
                key={i}
                className="group relative flex flex-col justify-between rounded-2xl bg-mist p-5 transition-all duration-300 hover:bg-mist-strong hover:shadow-[var(--shadow-card)]"
              >
                <div className="flex items-center justify-between">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-surface text-fg-dim shadow-[0_1px_3px_rgba(0,0,0,0.06)] ring-1 ring-black/[0.04] transition-all duration-300 group-hover:scale-105 group-hover:text-accent dark:ring-white/[0.08]">
                    <IconCmp size={18} weight="regular" />
                  </span>
                  <span className="text-[12px] font-semibold tabular-nums text-accent">
                    0{i + 1}
                  </span>
                </div>
                <p className="mt-5 text-[13px] leading-relaxed text-fg-body">
                  <L en={item.en} th={item.th} />
                </p>
              </div>
            );
          })}
        </div>
      </motion.section>

      {/* Toolkit */}
      <motion.section {...revealProps(2, reduced)}>
        <SectionHeader icon={Wrench} title={<L en={enD.toolkitTitle} th={thD.toolkitTitle} />} />

        <div className="mt-4 overflow-hidden rounded-2xl bg-mist p-2">
          <LogoBlurRow logos={["Cursor", "Claude", "Copilot", "Antigravity", "opencode"]} desktopCount={5} mobileCount={3} />
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
          {stacks.map(([cat, tags, IconCmp]) => (
            <div key={cat} className="flex flex-col rounded-2xl bg-mist p-5 transition-all duration-300 hover:bg-mist-strong">
              <p className="flex items-center gap-2.5 text-[13px] font-semibold text-fg-muted">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-surface text-fg-dim shadow-[0_1px_2px_rgba(0,0,0,0.05)] ring-1 ring-black/[0.04] dark:ring-white/[0.08]">
                  <IconCmp size={15} weight="bold" />
                </span>
                <L en={enD.toolkit[cat]} th={thD.toolkit[cat]} />
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                {tags.map(([tag, TagIcon]) => (
                  <span
                    key={tag}
                    className="group flex items-center gap-2 rounded-full bg-surface px-3 py-1.5 text-[12px] font-medium text-fg-body shadow-[0_1px_2px_rgba(0,0,0,0.05)] ring-1 ring-black/[0.04] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md dark:ring-white/[0.08]"
                  >
                    <TagIcon className="h-4 w-4 shrink-0 opacity-70 grayscale transition-all duration-300 group-hover:scale-110 group-hover:opacity-100 group-hover:grayscale-0" />
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </motion.section>

      {/* Social / Contact Links */}
      <motion.section {...revealProps(3, reduced)}>
        <SectionHeader icon={EnvelopeSimple} title={<L en={enD.contactTitle} th={thD.contactTitle} />} />
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {activeSocials.map(([label, handle, href, IconCmp]) => (
            <motion.a
              key={label}
              href={href}
              target={href.startsWith("http") ? "_blank" : undefined}
              rel={href.startsWith("http") ? "noopener" : undefined}
              className="group flex items-center justify-between gap-4 rounded-2xl bg-mist p-4 transition-all duration-300 hover:bg-mist-strong hover:shadow-[var(--shadow-card)]"
              {...revealProps(0, reduced)}
            >
              <div className="flex items-center gap-3.5">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-surface text-fg-muted shadow-[0_1px_3px_rgba(0,0,0,0.06)] ring-1 ring-black/[0.04] transition-all duration-300 group-hover:scale-105 group-hover:text-accent dark:ring-white/[0.08]">
                  <IconCmp className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-[14px] font-semibold text-fg transition-colors duration-300 group-hover:text-accent">
                    {label}
                  </p>
                  <p className="mt-0.5 text-[12px] text-fg-muted">
                    {handle}
                  </p>
                </div>
              </div>

              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-surface text-fg-dim shadow-[0_1px_3px_rgba(0,0,0,0.06)] ring-1 ring-black/[0.04] transition-all duration-300 group-hover:text-accent dark:ring-white/[0.08]">
                <ArrowUpRight
                  weight="bold"
                  size={15}
                  className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                />
              </span>
            </motion.a>
          ))}
        </div>
      </motion.section>
    </div>
    </div>
  );
}


