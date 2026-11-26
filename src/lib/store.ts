"use client";

import { useSyncExternalStore } from "react";

/**
 * Tiny localStorage-backed store. Works with SSR (server snapshot = initial)
 * and syncs across tabs. Everything a participant saves stays in their browser.
 */
export function createLocalStore<T>(key: string, initial: T) {
  const listeners = new Set<() => void>();
  let cacheRaw: string | null | undefined;
  let cache: T = initial;

  const read = (): T => {
    if (typeof window === "undefined") return initial;
    const raw = window.localStorage.getItem(key);
    if (raw !== cacheRaw) {
      cacheRaw = raw;
      try {
        cache = raw == null ? initial : (JSON.parse(raw) as T);
      } catch {
        cache = initial;
      }
    }
    return cache;
  };

  const subscribe = (l: () => void) => {
    listeners.add(l);
    const onStorage = (e: StorageEvent) => {
      if (e.key === key) l();
    };
    window.addEventListener("storage", onStorage);
    return () => {
      listeners.delete(l);
      window.removeEventListener("storage", onStorage);
    };
  };

  const set = (v: T | ((prev: T) => T)) => {
    const next = typeof v === "function" ? (v as (p: T) => T)(read()) : v;
    if (next === undefined || next === null || next === "") window.localStorage.removeItem(key);
    else window.localStorage.setItem(key, JSON.stringify(next));
    listeners.forEach((l) => l());
  };

  const use = () => [useSyncExternalStore(subscribe, read, () => initial), set] as const;

  return { use, set, read };
}

export type Progress = { days: number[]; exercises: string[] };

export const progressStore = createLocalStore<Progress>("qa-academy:progress", { days: [], exercises: [] });
export const groqKeyStore = createLocalStore<string>("qa-academy:groq-key", "");
export const groqModelStore = createLocalStore<string>("qa-academy:groq-model", "llama-3.3-70b-versatile");
export const checklistStore = createLocalStore<Record<string, boolean>>("qa-academy:checklist", {});
