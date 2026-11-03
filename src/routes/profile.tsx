import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Settings, Camera } from "lucide-react";
import { toast } from "sonner";
import { AppShell } from "@/components/AppShell";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { FlagIcon } from "@/components/FlagIcon";
import { ACHIEVEMENTS } from "@/lib/achievements";
import { useT, useLang, setLang, type Lang } from "@/lib/i18n";
import { SENSORS, usePlantData } from "@/lib/plant-data";

export const Route = createFileRoute("/profile")({
  head: () => ({
    meta: [
      { title: "Profile — Sprout" },
      { name: "description", content: "Your gardener profile, badges and settings." },
      { property: "og:title", content: "Profile — Sprout" },
      { property: "og:description", content: "Gardener profile and settings." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Profile,
});

function Profile() {
  const { sensors } = usePlantData();
  const t = useT();
  const [avatar, setAvatar] = useState<string | null>(null);
  const [name, setName] = useState("Alex Michaellson");
  const top = SENSORS.filter((s) => ["soilMoisture", "light", "temperature"].includes(s.key));

  return (
    <AppShell title="Profile">
      <div className="flex justify-end">
        <SettingsSheet name={name} setName={setName} />
      </div>
      <div className="flex flex-col items-center">
        <label className="relative grid h-28 w-28 cursor-pointer place-items-center overflow-hidden rounded-full bg-leaf text-5xl shadow-soft">
          {avatar ? <img src={avatar} alt={t("Avatar")} className="h-full w-full object-cover" /> : "🌻"}
          <span className="absolute bottom-1 right-1 grid h-7 w-7 place-items-center rounded-full bg-card text-primary"><Camera className="h-4 w-4" /></span>
          <input type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files?.[0] && setAvatar(URL.createObjectURL(e.target.files[0]))} />
        </label>
        <h2 className="mt-3 text-2xl font-bold text-primary">{name}</h2>
        <p className="text-sm text-muted-foreground">{t("Rank: Novice")}</p>
      </div>

      <h3 className="mb-2 mt-6 font-bold text-primary">{t("Most used stats")}</h3>
      <div className="grid grid-cols-3 gap-3">
        {top.map((s) => (
          <div key={s.key} className="rounded-2xl bg-card p-3 text-center shadow-soft">
            <p className="text-xl font-bold text-primary">{sensors[s.key]}{s.unit}</p>
            <p className="text-xs text-muted-foreground">{t(s.label)}</p>
          </div>
        ))}
      </div>

      <div className="mb-2 mt-6 flex items-center justify-between">
        <h3 className="font-bold text-primary">{t("Achievements")}</h3>
        <Link to="/achievements" className="text-sm text-muted-foreground">{t("See all")}</Link>
      </div>
      <div className="flex gap-3">
        {ACHIEVEMENTS.filter((a) => a.unlocked).map((a) => (
          <div key={a.name} className="flex-1 rounded-2xl bg-card p-3 text-center shadow-soft">
            <div className="text-3xl">{a.icon}</div>
            <p className="text-xs font-semibold">{t(a.name)}</p>
          </div>
        ))}
      </div>
    </AppShell>
  );
}

function SettingsSheet({ name, setName }: { name: string; setName: (n: string) => void }) {
  const t = useT();
  const lang = useLang();
  return (
    <Sheet>
      <SheetTrigger asChild>
        <button aria-label={t("Settings")} className="grid h-10 w-10 place-items-center rounded-full bg-secondary text-primary"><Settings className="h-5 w-5" /></button>
      </SheetTrigger>
      <SheetContent className="w-full max-w-md overflow-y-auto">
        <SheetHeader><SheetTitle>{t("Settings")}</SheetTitle></SheetHeader>
        <div className="mt-4 grid gap-5 px-4">
          <div className="grid gap-1.5">
            <label className="text-sm font-semibold">{t("Name")}</label>
            <Input value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div className="grid gap-1.5">
            <label className="text-sm font-semibold">{t("Language")}</label>
            <Select value={lang} onValueChange={(v) => setLang(v as Lang)}>
              <SelectTrigger className="rounded-xl">
                <span className="flex items-center gap-2">
                  <FlagIcon lang={lang} className="h-4 w-4" />
                  <SelectValue />
                </span>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="en" textValue="English">
                  <span className="flex items-center gap-2"><FlagIcon lang="en" />English</span>
                </SelectItem>
                <SelectItem value="ru" textValue="Русский">
                  <span className="flex items-center gap-2"><FlagIcon lang="ru" />Русский</span>
                </SelectItem>
                <SelectItem value="be" textValue="Беларуская">
                  <span className="flex items-center gap-2"><FlagIcon lang="be" />Беларуская</span>
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="grid gap-1.5">
            <label className="text-sm font-semibold">{t("Login")}</label>
            <Input defaultValue="alex.m" />
          </div>
          <div className="grid gap-1.5">
            <label className="text-sm font-semibold">{t("New password")}</label>
            <Input type="password" placeholder="••••••••" />
          </div>
          <div className="grid gap-1.5">
            <label className="text-sm font-semibold">{t("Linked email")}</label>
            <Input type="email" placeholder="you@example.com" />
          </div>
          <Button className="rounded-full" onClick={() => toast.success(t("Settings saved"))}>{t("Save")}</Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}
