import React, { useEffect, useRef, useState } from "react";
import { ArrowUpRightIcon as ArrowUpRight } from "@phosphor-icons/react";
import { L } from "../i18n.ts";
import type { DBProject } from "../lib/portfolioData.ts";
import { getCoverSrcSet, getProjectCover, isDesignWork } from "../lib/projectMedia.ts";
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
  const sectionRef = useRef<HTMLElement>(null);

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

  const devWorks = works.filter((w) => !isDesignWork(w));
  const designWorks = works.filter((w) => isDesignWork(w));

  const featured = devWorks.find((x) => x.featured) || devWorks[0];
  const ordered = featured ? [featured, ...devWorks.filter((x) => x !== featured)] : [];

  return (
    <section id="works" ref={sectionRef} className="py-16 sm:py-24" data-no-reveal>
      <div className="container-apple">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end" data-reveal>
          <h2 className="display">
            <L en="Things I've built" th="ผลงานที่ลงมือทำ" />
          </h2>
          <p className="max-w-[380px] text-[14px] text-fg-muted">
            <L
              en="Production websites, Discord bots and communities — designed for real use, not demos."
              th="เว็บไซต์ Discord bot และคอมมูนิตี้ที่ใช้งานจริง — ออกแบบมาเพื่อ production ไม่ใช่แค่เดโม่"
            />
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-x-5 gap-y-9 sm:grid-cols-2 lg:grid-cols-3">
          {ordered.map((work) => {
            const src = getProjectCover(work);
            const CardTag: any = work.href ? "a" : "div";
            const label = categoryLabels[work.categories[0]];
            return (
              <div key={work.id || work.title} data-reveal>
                <CardTag
                  {...(work.href ? { href: work.href, target: "_blank", rel: "noopener" } : {})}
                  className="card block"
                >
                  <div className="shot aspect-[16/10]">
                    {src ? (
                      <img
                        src={src}
                        srcSet={getCoverSrcSet(src)}
                        sizes="(min-width: 1024px) 340px, (min-width: 640px) 46vw, 94vw"
                        alt={work.title}
                        loading="lazy"
                        decoding="async"
                      />
                    ) : (
                      <div className="shot__mono grid place-items-center text-[32px] font-bold text-fg-dim">
                        {work.monogram || work.title.slice(0, 2)}
                      </div>
                    )}
                  </div>
                  <div className="mt-3 flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <h3 className="text-[17px] font-bold leading-snug text-fg">
                        {work.title}
                      </h3>
                      <p className="mt-1 line-clamp-2 text-[13px] text-fg-muted">
                        <L en={work.desc} th={work.descTh} />
                      </p>
                      <p className="mt-2 flex flex-wrap gap-x-3 text-[12px] text-fg-dim">
                        {label && <span><L en={label.en} th={label.th} /></span>}
                        <span><L en={work.role} th={work.roleTh} /></span>
                        <span className="tabular-nums">{work.year}</span>
                      </p>
                    </div>
                    {work.href && (
                      <span className="card__go" aria-hidden="true">
                        <ArrowUpRight size={14} weight="bold" />
                      </span>
                    )}
                  </div>
                </CardTag>
              </div>
            );
          })}
        </div>

        <DesignShowcase works={designWorks} />

        <div className="mt-10 flex justify-center" data-reveal>
          <a href="/portfolio" className="btn-ghost">
            <L en="Explore all projects" th="สำรวจผลงานทั้งหมด" />
            <ArrowUpRight size={16} weight="bold" />
          </a>
        </div>
      </div>
    </section>
  );
}
