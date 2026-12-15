/** Shared Framer Motion constants matching src/styles/tokens.css */

export const EASE_EDITORIAL = [0.16, 1, 0.3, 1] as const;
export const EASE = EASE_EDITORIAL;

export const DUR_FAST = 0.2;

export const DUR_BASE = 0.3;
export const DUR = DUR_BASE;

export function revealProps(index: number, reduced: boolean | null) {
  if (reduced) {
    return {};
  }
  return {
    initial: { opacity: 0, y: 12 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, margin: "-40px" },
    transition: {
      duration: DUR_BASE,
      delay: index * 0.06,
      ease: EASE_EDITORIAL,
    },
  };
}
