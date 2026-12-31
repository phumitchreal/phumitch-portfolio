import { AnimatePresence, motion, useDragControls, useReducedMotion } from "framer-motion";
import { PauseIcon as Pause, PlayIcon as Play } from "@phosphor-icons/react";
import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { song } from "../content/song.ts";
import { lineAt, parseLyrics } from "../lib/lyrics.ts";
import { playSong, songAudio } from "../lib/songAudio.ts";
import { applyVolume, DEFAULT_VOLUME, savedVolume } from "../lib/volume.ts";
import LyricsBackdrop from "./LyricsBackdrop.tsx";
import SongPlayer from "./SongPlayer.tsx";

/** Player address for a YouTube or Spotify link; only used when the song has no audio file. */
function embedFor(link?: string): string | null {
  if (!link?.trim()) return null;
  try {
    const url = new URL(link.trim());
    const host = url.hostname.replace(/^www\./, "");
    const video = host === "youtu.be" ? url.pathname.slice(1) : /(^|\.)youtube\.com$/.test(host) ? url.searchParams.get("v") : null;
    if (video) return `https://www.youtube-nocookie.com/embed/${encodeURIComponent(video)}?rel=0&autoplay=1&playsinline=1`;
    const spotify = /^\/(?:intl-[a-z-]+\/)?(track|album|playlist)\/([A-Za-z0-9]+)/.exec(url.pathname);
    if (host === "open.spotify.com" && spotify) return `https://open.spotify.com/embed/${spotify[1]}/${spotify[2]}`;
  } catch {}
  return null;
}

/** The card's own size; song.css gives it the same width. */
const CARD = { width: 380, height: 640, radius: 28 };
/** Apple-like spring: quick away, a small overshoot, no wobble. */
const SPRING = { type: "spring", duration: 0.62, bounce: 0.24 } as const;
const SPRING_BACK = { type: "spring", duration: 0.42, bounce: 0 } as const;

export default function NavSong({ variant = "desktop" }: { variant?: "desktop" | "mobile" }) {
  const reduced = useReducedMotion() === true;
  const [open, setOpen] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(DEFAULT_VOLUME);
  const wrap = useRef<HTMLDivElement>(null);
  const sheet = useRef<HTMLDivElement>(null);
  const grab = useDragControls();
  /** The pill's outline inside the card, which is where the card grows from and shrinks back to. */
  const [shape, setShape] = useState({ height: CARD.height, pill: "" });
  const loudness = useRef(DEFAULT_VOLUME);

  const lines = useMemo(() => parseLyrics(song), []);
  const current = lineAt(lines, time);
  const hasAudio = !!song.audioUrl?.trim();
  const embedSrc = hasAudio ? null : embedFor(song.embedUrl || song.url);
  const active = playing || (open && embedSrc !== null);
  const desktop = variant === "desktop";

  // The song may already be playing: the intro starts it, and it runs on across pages.
  useEffect(() => {
    const el = songAudio();
    if (!el) return;
    const sync = () => {
      setPlaying(!el.paused);
      setTime(el.currentTime);
      setDuration(Number.isFinite(el.duration) ? el.duration : 0);
      setVolume(savedVolume());
    };
    const events = ["play", "pause", "ended", "loadedmetadata", "seeked"];
    sync();
    events.forEach((name) => el.addEventListener(name, sync));
    return () => events.forEach((name) => el.removeEventListener(name, sync));
  }, []);

  // `timeupdate` fires four times a second; lyrics need finer steps than that.
  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => setTime(songAudio()?.currentTime ?? 0), 100);
    return () => window.clearInterval(timer);
  }, [playing]);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      const target = e.target as Node;
      if (desktop && !embedSrc && !wrap.current?.contains(target) && !sheet.current?.contains(target)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      // The mobile menu listens too; one press closes only the player.
      e.stopImmediatePropagation();
      setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    window.addEventListener("keydown", onKey, true);
    return () => {
      document.removeEventListener("mousedown", onDown);
      window.removeEventListener("keydown", onKey, true);
    };
  }, [open, desktop, embedSrc]);

  const changeVolume = (value: number) => {
    if (value > 0) loudness.current = value;
    setVolume(value);
    const el = songAudio();
    if (el) applyVolume(el, value);
  };

  const toggle = () => {
    const el = songAudio();
    if (el && !el.paused) el.pause();
    else playSong();
  };

  const seek = (seconds: number) => {
    const el = songAudio();
    if (!el) return;
    el.currentTime = seconds;
    setTime(seconds);
    if (el.paused) playSong();
  };

  const show = () => {
    const pill = wrap.current?.getBoundingClientRect();
    if (desktop && pill) {
      const height = Math.min(CARD.height, window.innerHeight - pill.top - 24);
      setShape({ height, pill: `inset(0px 0px ${height - pill.height}px ${CARD.width - pill.width}px round ${pill.height / 2}px)` });
    }
    setOpen(true);
  };

  /** The pill opens the player and starts the song; while the player is up it plays and pauses. */
  const press = () => {
    if (!hasAudio) {
      if (open) setOpen(false);
      else show();
      return;
    }
    if (!open) {
      show();
      if (playing) return;
    }
    toggle();
  };

  const player = (
    <SongPlayer
      lines={lines} current={current} playing={playing} time={time} duration={duration} volume={volume} embedSrc={embedSrc}
      onToggle={toggle} onSeek={seek} onVolume={changeVolume} onMute={() => changeVolume(volume > 0 ? 0 : loudness.current || DEFAULT_VOLUME)} onClose={() => setOpen(false)}
      onGrab={desktop ? undefined : (e) => grab.start(e)}
    />
  );
  const Icon = active ? Pause : Play;
  const bars = <span className="eq shrink-0" data-still={active ? undefined : ""} aria-hidden="true"><span /><span /><span /></span>;

  return (
    <div ref={wrap} className={desktop ? "relative hidden lg:block" : "w-full"}>
      {/* Both variants are on the page and follow the same song; one of them draws the backdrop. */}
      {desktop && <LyricsBackdrop playing={playing} line={current >= 0 ? lines[current].text : null} />}

      {desktop ? (
        <button type="button" onClick={press} aria-expanded={open} aria-haspopup="dialog" className="song-pill">
          {bars}<span className="max-w-[116px] truncate">{song.title}</span><Icon size={10} weight="fill" />
        </button>
      ) : (
        <button type="button" onClick={press} aria-expanded={open} aria-haspopup="dialog" className="song-row">
          {song.cover && <img src={song.cover} alt="" />}
          <span className="min-w-0 flex-1">
            <span className="block truncate font-semibold text-fg">{song.title}</span>
            <span className="block truncate text-[13px] text-fg-muted">{song.artist}</span>
          </span>
          <Icon size={20} weight="fill" />
        </button>
      )}

      {desktop ? (
        <AnimatePresence>
          {open && (
            <motion.div
              ref={sheet} role="dialog" aria-label={song.title} className="song-pop"
              style={{ height: shape.height }} exit={{ opacity: 0, transition: { duration: reduced ? 0 : 0.12, delay: reduced ? 0 : 0.3 } }}
            >
              <motion.span className="song-pop__shadow" aria-hidden="true" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.1 } }} transition={{ duration: 0.5, delay: 0.2 }} />
              <motion.div
                className="song-pop__card" initial={reduced ? false : { clipPath: shape.pill }} animate={{ clipPath: `inset(0px 0px 0px 0px round ${CARD.radius}px)` }}
                exit={reduced ? undefined : { clipPath: shape.pill, transition: SPRING_BACK }} transition={SPRING}
              >
                {player}
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      ) : typeof document !== "undefined" && createPortal(
        <AnimatePresence>
          {open && (
            <motion.div
              ref={sheet} role="dialog" aria-modal="true" aria-label={song.title} className="song-sheet"
              initial={reduced ? false : { y: "100%", borderRadius: 40 }} animate={{ y: 0, borderRadius: 0 }}
              exit={reduced ? { opacity: 0 } : { y: "100%", borderRadius: 40, transition: SPRING_BACK }} transition={{ ...SPRING, bounce: 0.12 }}
              drag="y" dragControls={grab} dragListener={false} dragConstraints={{ top: 0, bottom: 0 }} dragElastic={{ top: 0, bottom: 0.9 }}
              onDragEnd={(_, info) => { if (info.offset.y > 120 || info.velocity.y > 600) setOpen(false); }}
            >
              {player}
            </motion.div>
          )}
        </AnimatePresence>,
        document.body,
      )}
    </div>
  );
}
