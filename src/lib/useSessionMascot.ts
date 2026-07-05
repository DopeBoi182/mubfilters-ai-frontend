"use client";

import { useSyncExternalStore } from "react";
import { AI_MASCOT_ASSETS, getSessionMascot } from "@/lib/aiAssets";

const COMPANION_KEY = "mub_companion_mascot";

export function useSessionMascot() {
  return useSyncExternalStore(
    () => () => {},
    () => getSessionMascot(COMPANION_KEY),
    () => AI_MASCOT_ASSETS[0]
  );
}
