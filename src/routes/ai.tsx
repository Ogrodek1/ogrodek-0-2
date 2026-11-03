import { createFileRoute } from "@tanstack/react-router";
import { Bot } from "lucide-react";
import { useT } from "@/lib/i18n";
import { AppShell } from "@/components/AppShell";

export const Route = createFileRoute("/ai")({
  head: () => ({
    meta: [
      { title: "AI helper — Sprout" },
      { name: "description", content: "An AI plant-care helper is coming soon." },
      { property: "og:title", content: "AI helper — Sprout" },
      { property: "og:description", content: "AI plant-care helper, coming soon." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AiPage,
});

function AiPage() {
  const t = useT();
  return (
    <AppShell title="AI helper">
      <div className="mt-24 flex flex-col items-center text-center">
        <div className="grid h-24 w-24 place-items-center rounded-full bg-leaf text-primary-foreground shadow-soft"><Bot className="h-12 w-12" /></div>
        <h2 className="mt-6 text-2xl font-bold text-primary">{t("Coming soon")}</h2>
        <p className="mt-2 max-w-xs text-muted-foreground">{t("Your personal plant assistant is growing. Check back soon!")}</p>
      </div>
    </AppShell>
  );
}
