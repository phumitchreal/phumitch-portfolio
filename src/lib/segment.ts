/**
 * Split copy into words. Thai has no spaces between words, so this needs a real
 * segmenter. Spaces and punctuation stay attached to the word before them.
 */
export function segmentWords(text: string, lang: "th" | "en"): string[] {
  if (typeof Intl === "undefined" || !("Segmenter" in Intl)) return text.split(/(?<=\s)/);
  const words: string[] = [];
  for (const part of new Intl.Segmenter(lang, { granularity: "word" }).segment(text)) {
    const last = words[words.length - 1];
    // Keep "Full-stack" whole, and never leave "ไม่" stranded from the word it negates.
    const joined = last !== undefined && (last.endsWith("-") || last === "ไม่");
    if (last === undefined || (part.isWordLike && !joined)) words.push(part.segment);
    else words[words.length - 1] += part.segment;
  }
  return words;
}
