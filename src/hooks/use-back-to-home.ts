import { useEffect } from "react";
import { useRouter } from "@tanstack/react-router";

const SENTINEL_KEY = "sproutBackSentinel";
let sentinelPushed = false;

function cleanPath(path: string) {
  return path.replace(/\/+$/, "") || "/";
}

/** Where one back press should land: the badges screen steps back to Profile. */
export function backTargetFor(path: string): "/profile" | "/" {
  return cleanPath(path) === "/achievements" ? "/profile" : "/";
}

function dialogIsOpen() {
  return document.querySelector('[role="dialog"]') !== null;
}

function toPath(url: string | URL | null | undefined) {
  if (url == null) return cleanPath(window.location.pathname);
  return cleanPath(new URL(String(url), window.location.href).pathname);
}

/*
 * A mirror of the history entries the router creates. Reading the screen the
 * user was on from React state is too late: by the time our popstate listener
 * runs, the router has already moved on. The router calls pushState/replaceState
 * for every navigation, so watching those calls gives the answer synchronously.
 */
const stack: string[] = [];
let cursor = 0;
let patched = false;

function mirrorHistory() {
  if (patched || typeof window === "undefined") return;
  patched = true;
  stack.push(cleanPath(window.location.pathname));
  cursor = 0;

  const push = window.history.pushState.bind(window.history);
  const replace = window.history.replaceState.bind(window.history);

  window.history.pushState = (state, title, url) => {
    stack.splice(cursor + 1);
    stack.push(toPath(url));
    cursor = stack.length - 1;
    push(state, title, url);
  };

  window.history.replaceState = (state, title, url) => {
    if (url != null) stack[cursor] = toPath(url);
    replace(state, title, url);
  };
}

/**
 * One press of the phone's back button always lands somewhere sensible:
 * - an open panel (Settings) closes and the screen it sits on stays put;
 * - the badges screen steps back to Profile;
 * - anywhere else it returns to the home screen.
 *
 * It works by keeping one spare history entry of its own, so the first back
 * press is spent on that entry instead of leaving the app.
 */
export function useBackToHome() {
  const router = useRouter();
  mirrorHistory();

  useEffect(() => {
    if (!sentinelPushed) {
      sentinelPushed = true;
      // Keep the router's own history fields in the new entry: dropping them
      // breaks its bookkeeping and makes it jump to "/" on the next back press.
      window.history.pushState({ ...(window.history.state ?? {}), [SENTINEL_KEY]: true }, "");
    }

    const onPopState = () => {
      // The screen the user was on when the press came in.
      const from = stack[cursor] ?? window.location.pathname;
      const path = cleanPath(window.location.pathname);
      console.debug("[back]", JSON.stringify({ from, path, stack: stack.slice(), cursor }));
      if (cursor + 1 < stack.length && stack[cursor + 1] === path) cursor += 1;
      else if (cursor - 1 >= 0 && stack[cursor - 1] === path) cursor -= 1;
      else {
        const i = stack.lastIndexOf(path);
        if (i >= 0) cursor = i;
      }

      const target = dialogIsOpen() ? from : backTargetFor(from);

      if (dialogIsOpen()) {
        // Make sure the open panel closes even if the screen behind it stayed mounted.
        document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }));
      }

      if (cleanPath(window.location.pathname) !== cleanPath(target)) {
        void router.navigate({ to: target, replace: true });
      }
    };

    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, [router]);
}
