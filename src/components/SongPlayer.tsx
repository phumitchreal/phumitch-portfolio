import {
  ArrowUpRightIcon as ArrowUpRight,
  InfoIcon as Info,
  PauseIcon as Pause,
  PlayIcon as Play,
  QuotesIcon as Quotes,
  SpeakerHighIcon as SpeakerHigh,
  SpeakerLowIcon as SpeakerLow,
  SpeakerSlashIcon as SpeakerSlash,
  XIcon as X,
} from "@phosphor-icons/react";
import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { song } from "../content/song.ts";
import { L } from "../i18n.ts";
import type { LyricLine } from "../lib/lyrics.ts";

export type PlayerProps = {
  lines: LyricLine[];
  current: number;
  playing: boolean;
  time: number;
  duration: number;
  volume: number;
  embedSrc: string | null;
  onToggle: () => void;
  onSeek: (seconds: number) => void;
  onVolume: (value: number) => void;
  onMute: () => void;
  onClose: () => void;
  /** Phone sheet: the header is the handle for pulling it down. */
  onGrab?: (e: PointerEvent) => void;
};

const clock = (seconds: number) =>
  Number.isFinite(seconds) ? `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}` : "0:00";

/** Range inputs paint their own filled part from this variable. */
const fill = (ratio: number) => ({ "--fill": `${Math.min(100, Math.max(0, ratio * 100))}%` }) as CSSProperties;

function Lyrics({ lines, current, onSeek }: Pick<PlayerProps, "lines" | "current" | "onSeek">) {
  const box = useRef<HTMLDivElement>(null);
  /** Leave the scroll alone for a few seconds after the reader takes over. */
  const held = useRef(0);

  useEffect(() => {
    const host = box.current;
    const line = host?.querySelector<HTMLElement>("[data-now]");
    if (!host || !line || Date.now() < held.current) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    host.scrollTo({ top: line.offsetTop - host.clientHeight * 0.34, behavior: still ? "auto" : "smooth" });
  }, [current]);

  const hold = () => { held.current = Date.now() + 3500; };
  const synced = lines.some((line) => line.time !== null);

  return (
    <div ref={box} className="song__lyrics" data-synced={synced ? "" : undefined} data-lenis-prevent tabIndex={0} onWheel={hold} onTouchMove={hold}>
      {lines.map((line, i) => {
        if (line.label) return <p key={i} className="song__singer">{line.text}</p>;
        const state = i === current ? { "data-now": "" } : i < current ? { "data-past": "" } : {};
        const { time } = line;
        return time === null ? (
          <p key={i} className="song__line" data-opens={line.opens ? "" : undefined}>{line.text}</p>
        ) : (
          <button key={i} type="button" className="song__line" data-opens={line.opens ? "" : undefined} {...state} onClick={() => { held.current = 0; onSeek(time); }}>
            {line.text}
          </button>
        );
      })}
    </div>
  );
}

/** The now-playing sheet: cover light behind everything, lyrics first, controls at the foot. */
export default function SongPlayer({
  lines, current, playing, time, duration, volume, embedSrc, onToggle, onSeek, onVolume, onMute, onClose, onGrab,
}: PlayerProps) {
  const [about, setAbout] = useState(false);
  const credits = song.credits ?? [];
  const Speaker = volume === 0 ? SpeakerSlash : volume < 0.5 ? SpeakerLow : SpeakerHigh;

  return (
    <div className="song" data-theme="dark" data-playing={playing ? "" : undefined}>
      {song.cover && <img className="song__light" src={song.cover} alt="" aria-hidden="true" />}

      <header className="song__head" data-grab={onGrab ? "" : undefined} onPointerDown={onGrab}>
        {song.cover && <img className="song__cover" src={song.cover} alt="" />}
        <div className="song__name">
          <p>{song.title}</p>
          <p>{song.artist}</p>
        </div>
        <button type="button" className="song__icon" onClick={onClose} aria-label="ปิด / Close"><X size={16} /></button>
      </header>

      {embedSrc ? (
        <iframe className="song__video" src={embedSrc} title={song.title} allow="autoplay; encrypted-media; fullscreen; picture-in-picture" allowFullScreen />
      ) : about || lines.length === 0 ? (
        <div className="song__about">
          <dl>
            {credits.map((credit) => (
              <div key={credit.en}>
                <dt><L en={credit.en} th={credit.th} /></dt>
                <dd>{credit.names}</dd>
              </div>
            ))}
          </dl>
          {song.url && (
            <a href={song.url} target="_blank" rel="noopener"><L en="Watch the video on YouTube" th="ดู MV บน YouTube" /><ArrowUpRight size={14} weight="bold" /></a>
          )}
        </div>
      ) : (
        <Lyrics lines={lines} current={current} onSeek={onSeek} />
      )}

      {!embedSrc && (
        <footer className="song__foot">
          <input
            type="range" className="song__range" min={0} max={duration || 1} step={0.1} value={Math.min(time, duration || 1)}
            style={fill(time / (duration || 1))} onChange={(e) => onSeek(Number(e.target.value))}
            aria-label="ตำแหน่งเพลง / Position" aria-valuetext={clock(time)}
          />
          <p className="song__time"><span>{clock(time)}</span><span>{duration ? `-${clock(duration - time)}` : song.duration}</span></p>
          <div className="song__controls">
            <div className="song__volume">
              <button type="button" className="song__icon" onClick={onMute} aria-label="ปิดหรือเปิดเสียง / Mute"><Speaker size={18} /></button>
              <input
                type="range" className="song__range" min={0} max={100} value={Math.round(volume * 100)} style={fill(volume)}
                onChange={(e) => onVolume(Number(e.target.value) / 100)} aria-label="ระดับเสียง / Volume"
              />
            </div>
            <button type="button" className="song__play" onClick={onToggle} aria-label={playing ? "หยุด / Pause" : "เล่น / Play"}>
              {playing ? <Pause size={24} weight="fill" /> : <Play size={24} weight="fill" />}
            </button>
            <button type="button" className="song__swap" onClick={() => setAbout(!about)}>
              {about ? <Quotes size={16} /> : <Info size={16} />}
              {about ? <L en="Lyrics" th="เนื้อเพลง" /> : <L en="Credits" th="เครดิต" />}
            </button>
          </div>
        </footer>
      )}
    </div>
  );
}
