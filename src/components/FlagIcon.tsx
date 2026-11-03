import { useId } from "react";
import type { Lang } from "@/lib/i18n";
import { cn } from "@/lib/utils";

// Minimal, rounded flag pictograms drawn as inline SVG so they sit quietly
// next to the language names in Settings.
const PALETTE = {
  paper: "#f6f4ec",
  navy: "#2f4a6b",
  red: "#c2544d",
  blue: "#41729f",
  green: "#3f7a52",
};

function Frame({ children, className, label }: { children: React.ReactNode; className?: string; label: string }) {
  const id = useId();
  return (
    <svg
      viewBox="0 0 24 24"
      role="img"
      aria-label={label}
      className={cn("h-5 w-5 shrink-0", className)}
    >
      <clipPath id={id}>
        <rect width="24" height="24" rx="6" />
      </clipPath>
      <g clipPath={`url(#${id})`}>{children}</g>
      <rect x="0.5" y="0.5" width="23" height="23" rx="5.5" fill="none" stroke="rgba(23,58,44,0.14)" />
    </svg>
  );
}

export function FlagIcon({ lang, className }: { lang: Lang; className?: string }) {
  if (lang === "ru") {
    return (
      <Frame className={className} label="Flag of Russia">
        <rect width="24" height="24" fill={PALETTE.paper} />
        <rect y="8" width="24" height="8" fill={PALETTE.blue} />
        <rect y="16" width="24" height="8" fill={PALETTE.red} />
      </Frame>
    );
  }

  if (lang === "be") {
    return (
      <Frame className={className} label="Flag of Belarus">
        <rect width="24" height="24" fill={PALETTE.red} />
        <rect y="16" width="24" height="8" fill={PALETTE.green} />
        <rect width="7" height="24" fill={PALETTE.paper} />
        <g fill={PALETTE.red}>
          <path d="M3.5 3.5 5.6 6 3.5 8.5 1.4 6z" />
          <path d="M3.5 9.5 5.6 12 3.5 14.5 1.4 12z" />
          <path d="M3.5 15.5 5.6 18 3.5 20.5 1.4 18z" />
        </g>
      </Frame>
    );
  }

  return (
    <Frame className={className} label="Flag of the United Kingdom">
      <rect width="24" height="24" fill={PALETTE.navy} />
      <path d="M0 0 24 24M24 0 0 24" stroke={PALETTE.paper} strokeWidth="5" />
      <path d="M0 0 24 24M24 0 0 24" stroke={PALETTE.red} strokeWidth="1.8" />
      <path d="M12 0v24M0 12h24" stroke={PALETTE.paper} strokeWidth="7" />
      <path d="M12 0v24M0 12h24" stroke={PALETTE.red} strokeWidth="3.4" />
    </Frame>
  );
}

export const FLAGS: Record<Lang, { label: string }> = {
  en: { label: "English" },
  ru: { label: "Русский" },
  be: { label: "Беларуская" },
};
