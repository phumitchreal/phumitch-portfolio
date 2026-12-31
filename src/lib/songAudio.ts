import { song } from "../content/song.ts";
import { applyVolume, savedVolume } from "./volume.ts";

let audio: HTMLAudioElement | null = null;

/** The one player for the whole visit. It lives outside the page, so changing pages does not stop it. */
export function songAudio(): HTMLAudioElement | null {
  const src = song.audioUrl?.trim();
  if (!src || typeof Audio === "undefined") return null;
  if (!audio) {
    audio = new Audio();
    audio.preload = "none";
    audio.src = src;
  }
  return audio;
}

/** Call from a tap: browsers do not let sound start any other way. */
export function playSong(from?: number) {
  const el = songAudio();
  if (!el) return;
  if (from !== undefined) {
    el.currentTime = from;
    // Safari forgets a position set before it knows the file.
    if (from > 0 && el.readyState < 1) el.addEventListener("loadedmetadata", () => { el.currentTime = from; }, { once: true });
  }
  applyVolume(el, savedVolume());
  el.play().catch(() => {});
}
