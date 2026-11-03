import { useEffect } from "react";
import { useRouter } from "@tanstack/react-router";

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

/**
 * One press of the phone's back button always lands somewhere sensible:
 * - from the badges screen or the settings panel, back returns to the screen
 *   they live on (Profile);
 * - from anywhere else it returns to the home screen.
 *
 * It works by keeping one spare history entry of its own, so the first back
 * press is spent on that entry instead of leaving the app.
 */
export function useBackToHome() {
  const router = useRouter();

  useEffect(() => {
    if (!sentinelPushed) {
      sentinelPushed = true;
      window.history.pushState(SENTINEL_STATE, "");
    }

    const onPopState = () => {
      if (dialogIsOpen()) {
        // Back closes the open panel rather than leaving the screen, so put the
        // spare entry back for the next press.
        document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }));
        window.history.pushState(SENTINEL_STATE, "");
        return;
      }

      const path = window.location.pathname.replace(/\/+$/, "") || "/";
      if (path === "/achievements") void router.navigate({ to: "/profile" });
      else if (path !== "/") void router.navigate({ to: "/" });
    };

    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, [router]);
}
