export const AI_MASCOT_ASSETS = [
  "/ai/ai-mascot-1-wave.png",
  "/ai/ai-mascot-2-checklist.png",
  "/ai/ai-mascot-3-search.png",
  "/ai/ai-mascot-4-thumbsup.png",
  "/ai/ai-mascot-5-thinking.png",
] as const;

export type AiMascotAsset = (typeof AI_MASCOT_ASSETS)[number];

export type PopupSide = "left" | "right";

export function pickRandomMascot(exclude?: string): AiMascotAsset {
  const pool = exclude
    ? AI_MASCOT_ASSETS.filter((asset) => asset !== exclude)
    : AI_MASCOT_ASSETS;

  return pool[Math.floor(Math.random() * pool.length)] ?? AI_MASCOT_ASSETS[0];
}

export function pickRandomSide(): PopupSide {
  return Math.random() > 0.5 ? "right" : "left";
}

export function getSessionMascot(storageKey: string): AiMascotAsset {
  if (typeof window === "undefined") {
    return AI_MASCOT_ASSETS[0];
  }

  const stored = sessionStorage.getItem(storageKey);
  if (stored && AI_MASCOT_ASSETS.includes(stored as AiMascotAsset)) {
    return stored as AiMascotAsset;
  }

  const selected = pickRandomMascot();
  sessionStorage.setItem(storageKey, selected);
  return selected;
}
