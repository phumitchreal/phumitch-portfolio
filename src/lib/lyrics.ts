import type { Song } from "../content/song.ts";

export type LyricLine = {
  text: string;
  /** Seconds into the song, when the song carries timings. */
  time: number | null;
  /** "[ KRK ]" lines name who sings next; they are labels, not lyrics. */
  label: boolean;
  /** First line of a verse. */
  opens: boolean;
};

export function parseLyrics(song: Song): LyricLine[] {
  const times = song.lyricTimes ?? [];
  let sung = 0;
  let opens = true;
  const lines: LyricLine[] = [];
  for (const raw of (song.lyrics ?? "").split("\n")) {
    const text = raw.trim();
    if (!text) {
      opens = true;
      continue;
    }
    const label = /^\[.*\]$/.test(text);
    lines.push({
      text: label ? text.replace(/^\[\s*|\s*\]$/g, "") : text,
      time: label ? null : (times[sung++] ?? null),
      label,
      opens,
    });
    opens = label;
  }
  return lines;
}

/** Index of the line being sung, or -1 before the first one. */
export function lineAt(lines: LyricLine[], seconds: number): number {
  let current = -1;
  for (let i = 0; i < lines.length; i++) {
    const { time } = lines[i];
    if (time === null) continue;
    // Light up a touch early: the eye needs a moment before the voice.
    if (time - 0.15 > seconds) break;
    current = i;
  }
  return current;
}
