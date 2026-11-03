import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Star, Lock, Trophy, Sparkles, Crown } from "lucide-react";
import { toast } from "sonner";
import { AppShell } from "@/components/AppShell";
import { useT } from "@/lib/i18n";

export const Route = createFileRoute("/lessons")({
  head: () => ({
    meta: [
      { title: "Lessons — Sprout" },
      { name: "description", content: "Learn gardening step by step with bite-sized lessons." },
      { property: "og:title", content: "Lessons — Sprout" },
      { property: "og:description", content: "Bite-sized gardening lessons." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Lessons,
});

const themes = [
  { title: "Introduction to gardening", lessons: ["What plants need", "Choosing a pot", "Soil basics", "First seeds", "Checkpoint"], done: 2 },
  { title: "Watering wisely", lessons: ["Thirsty or not?", "Drainage", "Humidity", "Checkpoint"], done: 0 },
  { title: "Light & seasons", lessons: ["Sun vs shade", "Grow lights", "Winter care", "Checkpoint"], done: 0 },
];
const offsets = ["ml-0", "ml-16", "ml-24", "ml-12", "-ml-8"];

function Lessons() {
  const [t, setT] = useState(0);
  const theme = themes[t] ?? themes[0]!;
  const tr = useT();
  const navigate = useNavigate();
  return (
    <AppShell title="Lessons">
      <div className="-mx-5 mb-4 flex gap-2 overflow-x-auto px-5 pb-1">
        {themes.map((th, i) => (
          <button key={th.title} onClick={() => setT(i)} className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold ${i === t ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground"}`}>
            {i + 1}. {tr(th.title)}
          </button>
        ))}
      </div>

      <div className="mb-6 grid grid-cols-2 gap-3">
        <button onClick={() => toast(tr("Daily facts are a premium feature 🌱"))} className="relative rounded-3xl bg-leaf p-4 text-left text-primary-foreground shadow-soft">
          <Crown className="absolute right-3 top-3 h-4 w-4 text-gold" />
          <Sparkles className="mb-2 h-6 w-6" />
          <p className="font-bold">{tr("Fact of the day")}</p>
          <p className="text-xs opacity-80">{tr("Premium")}</p>
        </button>
        <Link to="/achievements" className="rounded-3xl bg-card p-4 shadow-soft">
          <Trophy className="mb-2 h-6 w-6 text-gold" />
          <p className="font-bold text-primary">{tr("Achievements")}</p>
          <p className="text-xs text-muted-foreground">3 {tr("unlocked")}</p>
        </Link>
      </div>

      <h2 className="mb-4 text-center font-bold text-primary">{tr(theme.title)}</h2>
      <div className="flex flex-col items-center gap-6 pb-6">
        {theme.lessons.map((l, i) => {
          const state = i < theme.done ? "done" : i === theme.done ? "current" : "locked";
          return (
            <div key={l} className={`flex flex-col items-center ${offsets[i % offsets.length]}`}>
              <button
                disabled={state === "locked"}
                onClick={() => (t === 0 && i === 0 ? navigate({ to: "/lesson/what-plants-need" }) : toast(`${tr("Lesson:")} ${tr(l)}`))}
                className={`grid h-20 w-20 place-items-center rounded-full border-b-[6px] transition-transform active:translate-y-1 ${
                  state === "done" ? "border-primary bg-good text-primary-foreground" : state === "current" ? "animate-pulse border-primary bg-leaf text-primary-foreground" : "border-border bg-muted text-muted-foreground"
                }`}
              >
                {state === "locked" ? <Lock className="h-7 w-7" /> : <Star className="h-8 w-8 fill-current" />}
              </button>
              <span className="mt-1.5 text-xs font-semibold text-muted-foreground">{tr(l)}</span>
            </div>
          );
        })}
      </div>
    </AppShell>
  );
}
