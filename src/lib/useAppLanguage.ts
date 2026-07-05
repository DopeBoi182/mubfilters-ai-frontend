"use client";

import { useCallback, useSyncExternalStore } from "react";
import { AppLanguage, getLanguage, setLanguage as persistLanguage } from "@/lib/i18n";

const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function emitChange() {
  listeners.forEach((listener) => listener());
}

export function setAppLanguage(language: AppLanguage) {
  persistLanguage(language);
  emitChange();
}

export function useAppLanguage() {
  const language = useSyncExternalStore(
    subscribe,
    () => getLanguage(),
    (): AppLanguage => "id"
  );

  const setLanguage = useCallback((nextLanguage: AppLanguage) => {
    setAppLanguage(nextLanguage);
  }, []);

  return { language, setLanguage };
}
