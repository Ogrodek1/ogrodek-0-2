import { useSyncExternalStore } from "react";

const KEY = "sprout-crystals";
const DONE_KEY = "sprout-lessons-rewarded";
export const LESSON_REWARD = 7;

let crystals = 0;
let loaded = false;
const subs = new Set<() => void>();

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  crystals = Number(localStorage.getItem(KEY)) || 0;
}

export function getCrystals() {
  load();
  return crystals;
}

/** Grants the lesson reward once per lesson; returns true if it was granted now. */
export function rewardLesson(lessonId: string, amount = LESSON_REWARD): boolean {
  load();
  const done: string[] = JSON.parse(localStorage.getItem(DONE_KEY) ?? "[]");
  if (done.includes(lessonId)) return false;
  done.push(lessonId);
  localStorage.setItem(DONE_KEY, JSON.stringify(done));
  crystals += amount;
  localStorage.setItem(KEY, String(crystals));
  subs.forEach((f) => f());
  return true;
}

export function useCrystals(): number {
  return useSyncExternalStore(
    (f) => { subs.add(f); return () => subs.delete(f); },
    getCrystals,
    () => 0,
  );
}
