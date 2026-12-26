import { useEffect, useRef, useState } from "react";
import { ArrowUpRightIcon as ArrowUpRight } from "@phosphor-icons/react";
import { L } from "../i18n.ts";
import type { DBProject } from "../lib/portfolioData.ts";
import { getCoverSrcSet, getProjectCover, isDesignWork } from "../lib/projectMedia.ts";
import { onScrollFrame, span } from "../lib/scrollScene.ts";
import DesignShowcase from "./DesignShowcase.tsx";

interface Props {
  initialWorks: DBProject[];
}

const categoryLabels: Record<string, { en: string; th: string }> = {
  bot: { en: "Discord Bot", th: "Discord Bot" },
  website: { en: "Website", th: "เว็บไซต์" },
  community: { en: "Community", th: "คอมมูนิตี้" },
  design: { en: "Graphic Design", th: "ออกแบบภาพ" },
};

export default function HomeWorkShowcase({ initialWorks }: Props) {
  const [works, setWorks] = useState<DBProject[]>(initialWorks || []);
  const deck = useRef<HTMLUListElement>(null);

  const fetchLiveProjects = async () => {
    try {
      const { supabase } = await import("../db/supabase.js");
      const { data, error } = await supabase
        .from("portfolio_projects")
        .select("*")
        .order("sort_order", { ascending: true })
        .order("created_at", { ascending: false });

      if (!error && data && data.length > 0) {
        setWorks(
          data.map((item) => ({
            id: item.id,
            title: item.title,
            desc: item.desc_en,
            descTh: item.desc_th,
            href: item.href || undefined,
            tags: item.tags || [],
            categories: item.categories || ["website"],
            year: item.year || "2026",
            role: item.role_en,
            roleTh: item.role_th,
            monogram: item.monogram || item.title.slice(0, 2),
            cover: item.cover_url || undefined,
            cover_url: item.cover_url || undefined,
            featured: Boolean(item.featured),
            sort_order: item.sort_order ?? 0,
          }))
        );
      }
    } catch (err) {
      console.error("Error fetching live projects:", err);
    }
  };

  useEffect(() => {
    // 1. Fetch latest projects on client mount
    void fetchLiveProjects();

    // 2. Subscribe to real-time changes from Supabase
    let cancelled = false;
    let supabase: any;
    let channel: any;
    void import("../db/supabase.js").then(({ supabase: s }) => {
      if (cancelled) return;
      supabase = s;
      channel = s
        .channel("home-projects-realtime")
        .on(
          "postgres_changes",
          { event: "*", schema: "public", table: "portfolio_projects" },
          () => {
            void fetchLiveProjects();
          }
        )
        .subscribe();
    });

    return () => {
      cancelled = true;
      if (supabase && channel) supabase.removeChannel(channel);
    };
  }, []);

  // Reads the cards live on every frame, so refetched projects need no re-binding.
  useEffect(
    () =>
      onScrollFrame(() => {
        const cards = [...(deck.current?.children ?? [])] as HTMLElement[];
        const vh = window.innerHeight;
        const tops = cards.map((card) => card.getBoundingClientRect().top);
        cards.forEach((card, i) => {
          const rest = parseFloat(getComputedStyle(card).top) || 0;
          const next = tops[i + 1];
          card.style.setProperty("--enter", span(tops[i], vh, rest).toFixed(4));
          card.style.setProperty("--cover", next === undefined ? "0" : span(next, vh, rest).toFixed(4));
        });
      }),
    []
  );

  const devWorks = works.filter((w) => !isDesignWork(w));
  const designWorks = works.filter((w) => isDesignWork(w));

  const featured = devWorks.find((x) => x.featured) || devWorks[0];
  const ordered = featured ? [featured, ...devWorks.filter((x) => x !== featured)] : [];

  return (
    <>
      <section id="works" className="reel" data-theme="dark" data-no-reveal>
        <div className="container-apple">
          <h2 className="reel__title">
            <L en="Things I've built" th="ผลงานที่ลงมือทำ" />
          </h2>
          <p className="reel__lede">
            <L
              en="Production websites, Discord bots and communities, made for real use."
              th="เว็บไซต์ Discord bot และคอมมูนิตี้ที่มีคนใช้งานจริง"
            />
          </p>
        </div>

        <ul ref={deck} className="deck">
          {ordered.map((work) => {
            const src = getProjectCover(work);
            const label = categoryLabels[work.categories[0]];
            const body = (
              <>
                <div className="deck__copy">
                  <p className="deck__meta">
                    {label && <span><L en={label.en} th={label.th} /></span>}
                    <span className="tabular-nums">{work.year}</span>
                  </p>
                  <h3 className="deck__name">{work.title}</h3>
                  {(work.desc || work.descTh) && (
                    <p className="deck__desc">
                      <L en={work.desc || work.descTh} th={work.descTh || work.desc} />
                    </p>
                  )}
                  {work.href && (
                    <span className="deck__link">
                      <L en="Visit site" th="เปิดดูเว็บ" />
                      <ArrowUpRight size={16} />
                    </span>
                  )}
                </div>
                <div className="deck__shot">
                  {src ? (
                    <img
                      src={src}
                      srcSet={getCoverSrcSet(src)}
                      sizes="(min-width: 1024px) 940px, 92vw"
                      alt=""
                      loading="lazy"
                      decoding="async"
                    />
                  ) : (
                    <span className="deck__mono" aria-hidden="true">{work.monogram || work.title.slice(0, 2)}</span>
                  )}
                </div>
              </>
            );
            return (
              <li key={work.id || work.title} className="deck__item">
                {work.href ? (
                  <a href={work.href} target="_blank" rel="noopener" className="deck__card">{body}</a>
                ) : (
                  <div className="deck__card">{body}</div>
                )}
              </li>
            );
          })}
        </ul>

        <div className="reel__more">
          <a href="/portfolio" className="btn-ghost">
            <L en="Explore all projects" th="สำรวจผลงานทั้งหมด" />
            <ArrowUpRight size={16} />
          </a>
        </div>
      </section>

      {designWorks.length > 0 && (
        <div className="container-apple" data-no-reveal>
          <DesignShowcase works={designWorks} />
        </div>
      )}
    </>
  );
}
