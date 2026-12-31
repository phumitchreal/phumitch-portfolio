/** Song volume, remembered between visits. */
const KEY = "phumitch_song_volume";
export const DEFAULT_VOLUME = 0.3;

export function savedVolume(): number {
  try {
    const raw = localStorage.getItem(KEY);
    const value = raw === null ? NaN : Number(raw);
    if (value >= 0 && value <= 1) return value;
  } catch {}
  return DEFAULT_VOLUME;
}

const gains = new WeakMap<HTMLAudioElement, GainNode>();

/** iPhones ignore `audio.volume`, so there the sound goes through a gain node instead. */
function gainFor(audio: HTMLAudioElement): GainNode | null {
  const known = gains.get(audio);
  if (known) return known;
  audio.volume = 0.5;
  if (audio.volume === 0.5) return null;
  try {
    const context = new AudioContext();
    const gain = context.createGain();
    context.createMediaElementSource(audio).connect(gain).connect(context.destination);
    gains.set(audio, gain);
    return gain;
  } catch {
    return null;
  }
}

/** Call from a tap or drag: browsers only start audio contexts there. */
export function applyVolume(audio: HTMLAudioElement, value: number) {
  // Ears hear loudness on a curve; squaring makes the slider feel even.
  const level = value * value;
  const gain = gainFor(audio);
  if (gain) {
    gain.gain.value = level;
    void (gain.context as AudioContext).resume();
  } else {
    audio.volume = level;
  }
  try {
    localStorage.setItem(KEY, String(value));
  } catch {}
}
