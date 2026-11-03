import { useEffect, useRef } from "react";
import { useRouter, useRouterState } from "@tanstack/react-router";

const SENTINEL_STATE = { sproutBackSentinel: true };
let sentinelPushed = false;

/** Where one back press should land: the badges screen steps back to Profile. */
export function backTargetFor(path: string): "/profile" | "/" {
  const clean = path.replace(/\/+$/, "") || "/";
  return clean === "/achievements" ? "/profile" : "/";
}

function dialogIsOpen() {
  return document.querySelector('[role="dialog"]') !== null;
}

function cleanPath(path: string) {
  return path.replace(/\/+$/, "") || "/";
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
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  // The screen the user was on when the back press came in.
  const fromRef = useRef(pathname);

  useEffect(() => {
    fromRef.current = pathname;
  }, [pathname]);

  useEffect(() => {
    if (!sentinelPushed) {
      sentinelPushed = true;
      // Keep the router's own history fields in the new entry: dropping them
      // breaks its bookkeeping and makes it jump to "/" on the next back press.
      window.history.pushState({ ...(window.history.state ?? {}), [SENTINEL_KEY]: true }, "");
    }

    const onPopState = () => {
      const from = fromRef.current;
      const target = dialogIsOpen() ? from : backTargetFor(from);
      console.debug("[back]", JSON.stringify({ from, target, path: window.location.pathname, routerLoc: router.state.location, histLen: history.length, histState: history.state }));
      setTimeout(() => console.debug("[back-after]", JSON.stringify({ path: window.location.pathname, routerLoc: router.state.location })), 400);

      if (dialogIsOpen()) {
        // Make sure the open panel closes even if the screen behind it stayed mounted.
        document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }));
      }

      if (cleanPath(window.location.pathname) !== cleanPath(target)) {
        void router.navigate({ to: target as never, replace: true });
      }
    };

    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, [router]);
}
