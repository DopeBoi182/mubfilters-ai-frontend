"use client";

import { useSyncExternalStore } from "react";
import { getUsername } from "@/lib/auth";

export function useUsername() {
  return useSyncExternalStore(
    () => () => {},
    () => getUsername(),
    () => ""
  );
}
