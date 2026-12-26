import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowUpRightIcon as ArrowUpRight,
} from "@phosphor-icons/react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { EASE } from "../lib/motion.ts";
import { onScrollFrame, span } from "../lib/scrollScene.ts";
import { dicts, L } from "../i18n.ts";
import type { DBProject } from "../lib/portfolioData.ts";
import { getCoverSrcSet, getProjectCover, isDesignWork } from "../lib/projectMedia.ts";
import DesignShowcase from "./DesignShowcase.tsx";
import ImageLightbox from "./ImageLightbox.tsx";

interface Props {
  initialWorks: DBProject[];
}

const filters = [
  { id: "all", en: dicts.en.work.filterAll, th: dicts.th.work.filterAll },
  { id: "bot", en: dicts.en.work.filterBot, th: dicts.th.work.filterBot },
  { id: "website", en: dicts.en.work.filterWebsite, th: dicts.th.work.filterWebsite },
  { id: "community", en: dicts.en.work.filterCommunity, th: dicts.th.work.filterCommunity },
];

function mapProjectRow(item: any): DBProject {
  return {
    id: item.id,
    title: item.title,
    desc: item.desc_en || "",
    descTh: item.desc_th || "",
    href: item.href || undefined,
    tags: item.tags || [],
    categories: item.categories || ["website"],
    year: item.year || "2026",
    role: item.role_en || "",
    roleTh: item.role_th || "",
    monogram: item.monogram || (item.title || "").slice(0, 2),
    cover: item.cover_url || undefined,
    cover_url: item.cover_url || undefined,
    featured: Boolean(item.featured),
    sort_order: item.sort_order ?? 0,
  };
}

export default function WorkGridShowcase({ initialWorks }: Props) {
  const [works, setWorks] = useState<DBProject[]>(initialWorks || []);
  const [filter, setFilter] = useState("all");
  const [preview, setPreview] = useState<DBProject | null>(null);
  const reduced = useReducedMotion();

  const fetchLiveProjects = async () => {
    try {
      const { supabase } = await import("../db/supabase.js");
      const { data, error } = await supabase
        .from("portfolio_projects")
        .select("*")
        .order("sort_order", { ascending: true })
        .order("created_at", { ascending: false });

      if (!error && data) {
        setWorks(data.map(mapProjectRow));
      }
    } catch (err) {
      // Keep the server-rendered projects if the live fetch fails.
      console.warn("Failed to load live projects from Supabase:", err);
    }
  };

  useEffect(() => {
    // Refresh from the database so admin edits appear without a redeploy.
    void fetchLiveProjects();

    // Subscribe to realtime changes lazily (the client module is big).
    let cancelled = false;
    let supabase: any;
    let channel: any;
    void import("../db/supabase.js").then(({ supabase: s }) => {
      if (cancelled) return;
      supabase = s;
      channel = s
        .channel("work-grid-projects-realtime")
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

  const devWorks = useMemo(() => works.filter((work) => !isDesignWork(work)), [works]);
  const designWorks = useMemo(() => works.filter((work) => isDesignWork(work)), [works]);

  const filtered = useMemo(
    () =>
      filter === "all"
        ? devWorks
        : devWorks.filter((work) => work.categories?.includes(filter as any)),
    [devWorks, filter]
  );

  // Covers open like a laptop lid as they scroll in. Re-binds when the list changes,
  // so tiles brought in by a filter are placed straight away.
  const grid = useRef<HTMLDivElement>(null);
  useEffect(
    () =>
      onScrollFrame(() => {
        const vh = window.innerHeight;
        grid.current?.querySelectorAll<HTMLElement>(".lid").forEach((lid) => {
          lid.style.setProperty("--open", span(lid.getBoundingClientRect().top, vh, vh * 0.42).toFixed(4));
        });
      }),
    [filtered]
  );

  const renderTileBody = (work: DBProject, index: number) => {
    const cover = getProjectCover(work);
    return (
      <>
        <div className="pf-card__copy">
          <p className="deck__meta">
            {work.role && <span><L en={work.role} th={work.roleTh || work.role} /></span>}
            <span className="tabular-nums">{work.year}</span>
          </p>
          <h2 className="pf-card__name">{work.title}</h2>
          {(work.desc || work.descTh) && (
            <p className="deck__desc"><L en={work.desc || work.descTh} th={work.descTh || work.desc} /></p>
          )}
          {(work.href || cover) && (
            <span className="deck__link">
              {work.href ? <L en="Visit site" th="เปิดดูเว็บ" /> : <L en="View image" th="ดูภาพ" />}
              <ArrowUpRight size={16} />
            </span>
          )}
        </div>
        <div className="lid">
          <div className="lid__screen">
            {cover ? (
              <img
                src={cover}
                srcSet={getCoverSrcSet(cover)}
                sizes={index === 0 ? "(min-width: 1024px) 1000px, 92vw" : "(min-width: 900px) 560px, 92vw"}
                alt=""
                loading={index === 0 ? "eager" : "lazy"}
                decoding="async"
              />
            ) : (
              <span className="deck__mono" aria-hidden="true">{work.monogram}</span>
            )}
          </div>
        </div>
      </>
    );
  };

  return (
    <section data-no-reveal>
      <div
        className="pf-filters"
        role="group"
        aria-label={dicts.en.work.filterLabel}
      >
        {filters.map((item) => {
          const active = filter === item.id;
          return (
            <button
              key={item.id}
              type="button"
              aria-pressed={active}
              onClick={() => setFilter(item.id)}
              className={`relative cursor-pointer rounded-full px-4 py-2 text-[13px] font-bold transition-colors duration-200 ${
                active
                  ? "text-bg"
                  : "text-fg-muted hover:text-fg"
              }`}
            >
              {active && (
                <motion.span
                  layoutId="work-filter"
                  className="absolute inset-0 rounded-full bg-fg"
                  transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 420, damping: 36 }}
                />
              )}
              <span className="relative"><L en={item.en} th={item.th} /></span>
            </button>
          );
        })}
      </div>

      <div ref={grid} data-work-grid className="pf-grid">
        <AnimatePresence mode="popLayout" initial={false}>
          {filtered.map((work, index) => {
            const cover = getProjectCover(work);
            // Link → anchor; artwork without a link → lightbox button.
            const Tag: any = work.href ? "a" : cover ? "button" : "div";
            const tagProps = work.href
              ? { href: work.href, target: "_blank", rel: "noopener" }
              : cover
                ? { type: "button", onClick: () => setPreview(work) }
                : {};
            return (
              <motion.div
                key={work.id || work.title}
                className="pf-item"
                layout={!reduced}
                initial={reduced ? false : { opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.45, ease: EASE }}
              >
                <Tag {...tagProps} className="pf-card" data-work-tile data-tags={work.categories.join(",")}>
                  {renderTileBody(work, index)}
                </Tag>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      {filtered.length === 0 && (
        <p className="mt-8 rounded-[20px] bg-mist px-6 py-10 text-center text-[14px] text-fg-muted">
          <L en="No projects in this category yet." th="ยังไม่มีผลงานในหมวดหมู่นี้" />
        </p>
      )}

      <a href="https://zexta.xyz" target="_blank" rel="noopener" className="pf-more">
        <span>
          <L en={dicts.en.work.moreProjects} th={dicts.th.work.moreProjects} />
          <small>zexta.xyz</small>
        </span>
        <ArrowUpRight size={32} />
      </a>

      {preview && (
        <ImageLightbox
          src={getProjectCover(preview) || ""}
          alt={preview.title}
          onClose={() => setPreview(null)}
        />
      )}

      <DesignShowcase works={designWorks} />
    </section>
  );
}
