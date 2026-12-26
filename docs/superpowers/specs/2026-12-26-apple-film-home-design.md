# Home redesign: "through the black shirt" (v5)

**Why:** make the site feel like an Apple product page, with motion that is new rather than fade-ups.
**Approved:** 2026-12-26, approach A.

## Approaches
- **A. Zoom through the shirt (picked)** — one scroll-driven film. Needs careful tuning on phones.
- B. Bento only — simpler, but common.
- C. 3D character — the art has one side only; needs a new model and a heavier site.

## Scenes
1. **Hero** — giant "กี | ต้า" (Gui | tar) with the character standing in front; light pointer parallax.
2. **Zoom** — scrolling flies into the shirt while the letters part, until black fills the screen.
3. **Statement** — on black, the about text lights up word by word.
4. **Work** — full-screen cards; each new one slides over the last, which steps back.
5. **Bento** — photo, facts, skills, socials; tiles settle into place at different speeds.

## Rules
- White / black / grey; blue only for links, buttons and focus.
- Home is rebuilt; nav, footer and other pages follow through the shared tokens.
- Keep: content, live Supabase sync, TH/EN, dark mode, partners, girlfriend card, design slideshow.
- Shorter film on phones. Reduced motion or no JS: static, everything readable.
- Scenes are `position: sticky` + CSS variables written by `lib/scrollScene.ts`; no DOM pinning, so
  React re-renders and page navigation cannot break them.

## Build order
Character assets → tokens → film → work deck → bento → DESIGN.md → check TH/EN, light/dark, 1440/390, reduced motion.
