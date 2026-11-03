import { createFileRoute } from "@tanstack/react-router";
import { useT } from "@/lib/i18n";
import { AppShell } from "@/components/AppShell";
import { ACHIEVEMENTS } from "@/lib/achievements";

export const Route = createFileRoute("/achievements")({
  head: () => ({
    meta: [
      { title: "Achievements — Sprout" },
      { name: "description", content: "Badges you've earned while caring for your plants." },
      { property: "og:title", content: "Achievements — Sprout" },
      { property: "og:description", content: "Your plant-care badges." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AchievementsPage,
});

function AchievementsPage() {
  const t = useT();
  return (
    <AppShell title="Achievements">
      <div className="grid grid-cols-2 gap-3">
        {ACHIEVEMENTS.map((a) => (
          <div key={a.name} className={`rounded-3xl bg-card p-4 text-center shadow-soft ${a.unlocked ? "" : "opacity-40 grayscale"}`}>
            <div className="text-4xl">{a.icon}</div>
            <p className="mt-2 font-bold text-primary">{t(a.name)}</p>
            <p className="text-xs text-muted-foreground">{t(a.desc)}</p>
          </div>
        ))}
      </div>
    </AppShell>
  );
}
