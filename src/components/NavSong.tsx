import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowUpRightIcon as ArrowUpRight,
  MusicNotesIcon as MusicNotes,
  PauseIcon as Pause,
  PlayIcon as Play,
  SpeakerHighIcon as SpeakerHigh,
  SpeakerSlashIcon as SpeakerSlash,
  XIcon as X,
} from "@phosphor-icons/react";
import { useEffect, useRef, useState } from "react";
import { song } from "../content/song.ts";
import { DUR, EASE } from "../lib/motion.ts";

function formatTime(sec: number) {
  if (!Number.isFinite(sec) || sec < 0) return "0:00";
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
}

function getEmbedInfo(url?: string, explicitEmbed?: string): { src: string; kind: "youtube" | "spotify" | "custom" } | null {
  if (explicitEmbed?.trim()) {
    const src = explicitEmbed.trim();
    if (src.includes("spotify.com")) return { src, kind: "spotify" };
    if (src.includes("youtube")) return { src, kind: "youtube" };
    return { src, kind: "custom" };
  }
  if (!url?.trim()) return null;
  try {
    const parsed = new URL(url.trim());
    const host = parsed.hostname.replace(/^www\./, "");
    if (host === "youtu.be") {
      const id = parsed.pathname.split("/").filter(Boolean)[0];
      if (id) return { src: `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?rel=0`, kind: "youtube" };
    }
    if (host === "youtube.com" || host === "music.youtube.com" || host === "m.youtube.com") {
      const id = parsed.searchParams.get("v");
      if (id) return { src: `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?rel=0`, kind: "youtube" };
    }
    if (host === "open.spotify.com") {
      const m = /^\/(?:intl-[a-z-]+\/)?(track|album|playlist)\/([A-Za-z0-9]+)/.exec(parsed.pathname);
      if (m) return { src: `https://open.spotify.com/embed/${m[1]}/${m[2]}?utm_source=generator`, kind: "spotify" };
    }
  } catch {
    return null;
  }
  return null;
}

export default function NavSong({ variant = "desktop" }: { variant?: "desktop" | "mobile" }) {
  const [open, setOpen] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [lang, setLang] = useState<"th" | "en">("th");
  const wrapRef = useRef<HTMLDivElement>(null);
  const audioRef = useRef<HTMLAudioElement>(null);

  const hasAudio = Boolean(song.audioUrl?.trim());
  const embed = !hasAudio ? getEmbedInfo(song.url, song.embedUrl) : null;
  /** The card only opens from a tap, so the embed may start with sound straight away. */
  const embedSrc = embed && `${embed.src}${embed.src.includes("?") ? "&" : "?"}autoplay=1&playsinline=1`;
  /** With an embed, open means playing: closing the card removes the player and stops the song. */
  const active = playing || (open && embed !== null);
  const hasLyrics = Boolean(song.lyrics?.trim());
  const shortTitle = song.title.replace(/\s*\(.*\)\s*$/, "").trim() || song.title;
  const isEn = lang === "en";

  // Sync language with documentElement
  useEffect(() => {
    const sync = () => setLang(document.documentElement.lang === "en" ? "en" : "th");
    sync();
    const obs = new MutationObserver(sync);
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
    return () => obs.disconnect();
  }, []);

  const hasEmbed = embed !== null;

  // Close popover on click outside or Escape. An embed stays up, or the song would cut out.
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!hasEmbed && wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, hasEmbed]);

  const togglePlay = async () => {
    const audio = audioRef.current;
    if (!audio || !hasAudio) return;
    try {
      if (audio.paused) {
        await audio.play();
      } else {
        audio.pause();
      }
    } catch {
      setPlaying(false);
    }
  };

  /** The pill plays and pauses; starting also opens the card with the lyrics and controls. */
  const press = () => {
    if (!hasAudio) {
      setOpen((v) => !v);
      return;
    }
    if (!playing) setOpen(true);
    void togglePlay();
  };

  const toggleMute = () => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.muted = !audio.muted;
    setMuted(audio.muted);
  };

  const seek = (e: React.MouseEvent<HTMLDivElement>) => {
    const audio = audioRef.current;
    if (!audio || !duration) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
    audio.currentTime = ratio * duration;
    setCurrentTime(audio.currentTime);
  };

  const progress = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  return (
    <div ref={wrapRef} className={variant === "desktop" ? "relative hidden lg:block" : "relative w-full"}>
      {hasAudio && (
        <audio
          ref={audioRef}
          src={song.audioUrl}
          preload="none"
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onEnded={() => {
            setPlaying(false);
            setCurrentTime(0);
          }}
          onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
          onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
        />
      )}

      {variant === "desktop" ? (
        <button
          type="button"
          onClick={press}
          aria-expanded={open}
          aria-haspopup="dialog"
          title={`${song.title}${song.artist ? ` · ${song.artist}` : ""}`}
          className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-line bg-mist/70 px-2.5 py-1 text-[12px] font-medium text-fg transition-colors duration-200 hover:border-line-strong hover:bg-surface-hover"
        >
          <span
            className="eq shrink-0"
            aria-hidden="true"
            style={playing || !hasAudio ? undefined : { opacity: 0.45 }}
          >
            <span style={!playing && hasAudio ? { animationPlayState: "paused" } : undefined} />
            <span style={!playing && hasAudio ? { animationPlayState: "paused" } : undefined} />
            <span style={!playing && hasAudio ? { animationPlayState: "paused" } : undefined} />
          </span>
          <span className="max-w-[116px] truncate leading-none">{shortTitle}</span>
          {active ? (
            <Pause size={10} weight="fill" className="shrink-0 text-accent" />
          ) : (
            <Play size={10} weight="fill" className="shrink-0 text-fg-dim" />
          )}
        </button>
      ) : (
        <button
          type="button"
          onClick={press}
          aria-expanded={open}
          className="flex w-full cursor-pointer items-center justify-between gap-3 rounded-2xl border border-line bg-mist/70 px-4 py-3 text-left text-fg transition-colors duration-200 hover:border-line-strong hover:bg-surface-hover"
        >
          <span className="flex min-w-0 items-center gap-3">
            <span className="eq shrink-0" aria-hidden="true">
              <span />
              <span />
              <span />
            </span>
            <span className="min-w-0">
              <span className="block text-[10px] font-semibold uppercase tracking-[0.14em] text-fg-dim">
                {isEn ? "Now playing" : "กำลังฟัง"}
              </span>
              <span className="block truncate text-[13px] font-semibold leading-tight text-fg">
                {song.title}
              </span>
              {song.artist && (
                <span className="block truncate text-[11px] text-fg-muted">
                  {song.artist}{song.duration ? ` · ${song.duration}` : ""}
                </span>
              )}
            </span>
          </span>
          <span className="grid size-8 shrink-0 place-items-center rounded-full bg-accent text-white">
            {active ? <Pause size={12} weight="fill" /> : <Play size={12} weight="fill" />}
          </span>
        </button>
      )}

      <AnimatePresence>
        {open && (
          <motion.div
            role="dialog"
            aria-label={isEn ? "Song & lyrics" : "เพลงและเนื้อเพลง"}
            initial={{ opacity: 0, y: 10, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.97 }}
            transition={{ duration: DUR * 0.85, ease: EASE }}
            className={
              variant === "desktop"
                ? "absolute right-0 top-[calc(100%+12px)] z-[70] w-[328px] overflow-hidden rounded-2xl border border-line-strong bg-surface p-3 shadow-[var(--shadow-panel)]"
                : "mt-2 w-full overflow-hidden rounded-2xl border border-line-strong bg-surface p-3 shadow-[var(--shadow-card)]"
            }
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-2.5">
              <div className="flex min-w-0 items-center gap-2.5">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-mist text-fg-dim">
                  {song.cover ? (
                    <img src={song.cover} alt="" className="h-full w-full object-cover" />
                  ) : (
                    <MusicNotes size={18} weight="bold" />
                  )}
                </div>
                <div className="min-w-0">
                  <p className="truncate text-[13.5px] font-semibold leading-tight text-fg">
                    {song.title}
                  </p>
                  <p className="mt-0.5 truncate text-[11.5px] text-fg-muted">
                    {song.artist}
                    {song.year ? ` · ${song.year}` : ""}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label={isEn ? "Close" : "ปิด"}
                className="grid size-7 shrink-0 cursor-pointer place-items-center rounded-full text-fg-dim transition-colors hover:bg-mist hover:text-fg"
              >
                <X size={14} weight="bold" />
              </button>
            </div>

            {/* Player: HTML5 audio OR official YouTube/Spotify embed */}
            {hasAudio ? (
              <div className="mt-3 rounded-xl bg-mist/80 p-2.5">
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => void togglePlay()}
                    aria-label={playing ? (isEn ? "Pause" : "หยุดชั่วคราว") : isEn ? "Play" : "เล่นเพลง"}
                    className="grid size-8 shrink-0 cursor-pointer place-items-center rounded-full bg-accent text-white transition-colors hover:bg-accent-hover"
                  >
                    {playing ? <Pause size={13} weight="fill" /> : <Play size={13} weight="fill" />}
                  </button>

                  <div className="min-w-0 flex-1">
                    <div
                      role="progressbar"
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-valuenow={Math.round(progress)}
                      onClick={seek}
                      className="h-1.5 w-full cursor-pointer overflow-hidden rounded-full bg-line-strong"
                    >
                      <div
                        className="h-full rounded-full bg-accent transition-[width] duration-150"
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                    <div className="mt-1 flex items-center justify-between font-mono text-[10px] text-fg-dim tabular-nums">
                      <span>{formatTime(currentTime)}</span>
                      <span>{duration > 0 ? formatTime(duration) : song.duration || "0:00"}</span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={toggleMute}
                    aria-label={muted ? (isEn ? "Unmute" : "เปิดเสียง") : isEn ? "Mute" : "ปิดเสียง"}
                    className="grid size-7 shrink-0 cursor-pointer place-items-center rounded-full text-fg-muted transition-colors hover:bg-surface hover:text-fg"
                  >
                    {muted ? <SpeakerSlash size={14} weight="bold" /> : <SpeakerHigh size={14} weight="bold" />}
                  </button>
                </div>
              </div>
            ) : embed ? (
              <div className="mt-3 overflow-hidden rounded-xl border border-line bg-mist">
                <iframe
                  src={embedSrc ?? embed.src}
                  title={song.title}
                  allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                  allowFullScreen
                  className={embed.kind === "spotify" ? "h-[152px] w-full border-0" : "aspect-video w-full border-0"}
                />
              </div>
            ) : null}

            {hasLyrics && (
              <div className="mt-2.5 rounded-xl bg-mist/50 p-3">
                <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-fg-dim">
                  {isEn ? "Lyrics" : "เนื้อเพลง"}
                </p>
                <div
                  tabIndex={0}
                  data-lenis-prevent
                  className="mt-1.5 max-h-48 overflow-y-auto whitespace-pre-line pr-1 text-[12.5px] leading-relaxed text-fg-body"
                >
                  {song.lyrics}
                </div>
              </div>
            )}

            {song.credits && song.credits.length > 0 && (
              <div className="mt-2.5 rounded-xl bg-mist/50 p-3">
                <p className="text-[11px] font-semibold text-fg-dim">{isEn ? "Credits" : "เครดิต"}</p>
                <dl className="mt-1.5 grid grid-cols-[auto_1fr] gap-x-3 gap-y-0.5 text-[12px] leading-relaxed">
                  {song.credits.map((credit) => (
                    <div key={credit.en} className="contents">
                      <dt className="text-fg-muted">{isEn ? credit.en : credit.th}</dt>
                      <dd className="text-right font-medium text-fg">{credit.names}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            )}

            {/* External link: the lyrics page when we have one, otherwise just the song */}
            {(song.lyricsUrl || song.url) && (
              <a
                href={(!hasLyrics && song.lyricsUrl) || song.url}
                target="_blank"
                rel="noopener"
                className="mt-2.5 flex h-9 w-full items-center justify-center gap-1.5 rounded-full border border-line bg-transparent text-[12px] font-medium text-fg transition-colors hover:border-line-strong hover:bg-mist"
              >
                <span>
                  {!hasLyrics && song.lyricsUrl
                    ? isEn ? "Read the lyrics under the video" : "อ่านเนื้อเพลงใต้คลิปบน YouTube"
                    : isEn ? "Open in YouTube" : "ฟังต่อบน YouTube"}
                </span>
                <ArrowUpRight size={13} weight="bold" />
              </a>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
