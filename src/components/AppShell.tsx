import { Link } from "@tanstack/react-router";
import { Bot, BarChart3, BookOpen, CalendarDays, Flame, Diamond, User, Bluetooth, CheckCircle2 } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { useT } from "@/lib/i18n";
import { useCrystals } from "@/lib/crystals";
import { useDeviceStatus, useOnlineStatus } from "@/lib/device-status";

const tabs = [
  { to: "/", icon: BarChart3, label: "Stats" },
  { to: "/ai", icon: Bot, label: "AI" },
  { to: "/lessons", icon: BookOpen, label: "Lessons" },
  { to: "/calendar", icon: CalendarDays, label: "Notes" },
  { to: "/profile", icon: User, label: "Profile" },
] as const;

export function AppShell({ title, children }: { title: string; children: ReactNode }) {
  const { bluetooth, deviceName } = useDeviceStatus();
  const online = useOnlineStatus();
  const t = useT();
  const crystals = useCrystals();
  return (
    <div className="mx-auto flex min-h-screen max-w-md flex-col bg-background">
      <header className="sticky top-0 z-10 flex items-center justify-between bg-background/90 px-5 py-4 backdrop-blur">
        <div className="flex items-center gap-1.5">
          <div className="flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1 text-sm font-bold text-secondary-foreground">
            <Flame className="h-4 w-4 text-warn" /> 25
          </div>
          <div className="flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1 text-sm font-bold text-secondary-foreground" aria-label={`${t("Crystals")}: ${crystals}`}>
            <Diamond className="h-4 w-4 fill-crystal/30 text-crystal" /> {crystals}
          </div>
        </div>
        <h1 className="text-lg font-bold text-primary">{t(title)}</h1>
        <div className="flex gap-2">
          <Bluetooth
            className={cn("h-5 w-5", bluetooth ? "text-good" : "text-bad")}
            role="img"
            aria-label={bluetooth ? `${t("Bluetooth: connected to")} ${deviceName ?? t("device")}` : t("Bluetooth: not connected")}
          />
          <CheckCircle2
            className={cn("h-5 w-5", online ? "text-good" : "text-bad")}
            role="img"
            aria-label={online ? t("Wi-Fi: connected") : t("Wi-Fi: not connected")}
          />
        </div>
      </header>
      <main className="flex-1 px-5 pb-28">{children}</main>
      <nav className="fixed inset-x-0 bottom-0 z-20 mx-auto max-w-md border-t border-border bg-card px-2 pb-3 pt-2">
        <ul className="flex justify-around">
          {tabs.map(({ to, icon: Icon, label }) => (
            <li key={to}>
              <Link
                to={to}
                activeOptions={{ exact: to === "/" }}
                className="flex flex-col items-center gap-0.5 rounded-2xl px-3 py-1.5 text-xs text-muted-foreground transition-colors data-[status=active]:bg-secondary data-[status=active]:text-primary"
              >
                <Icon className="h-5 w-5" />
                {t(label)}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
