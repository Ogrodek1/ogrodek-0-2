import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { format } from "date-fns";
import { ru, be, enGB } from "date-fns/locale";
import { Bold, Italic, Underline, Trash2 } from "lucide-react";
import { useT, useLang } from "@/lib/i18n";
import { AppShell } from "@/components/AppShell";
import { Calendar } from "@/components/ui/calendar";

export const Route = createFileRoute("/calendar")({
  head: () => ({
    meta: [
      { title: "Calendar & notes — Sprout" },
      { name: "description", content: "Keep a styled garden diary for each day." },
      { property: "og:title", content: "Calendar & notes — Sprout" },
      { property: "og:description", content: "Your garden diary." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: CalendarPage,
});

const KEY = "sprout-notes";
const fonts = [
  { label: "Nunito", value: "Nunito" },
  { label: "Comfortaa", value: "Comfortaa" },
  { label: "Lora", value: "Lora" },
  { label: "Caveat", value: "Caveat" },
];
const sizes = [{ l: "S", v: "2" }, { l: "M", v: "3" }, { l: "L", v: "5" }, { l: "XL", v: "6" }];
const colors = ["var(--foreground)", "var(--primary)", "var(--good)", "var(--warn)", "var(--bad)"];

function CalendarPage() {
  const t = useT();
  const lang = useLang();
  const [date, setDate] = useState<Date>(new Date());
  const [notes, setNotes] = useState<Record<string, string>>({});
  const ref = useRef<HTMLDivElement>(null);
  const key = format(date, "yyyy-MM-dd");

  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    setNotes(JSON.parse(localStorage.getItem(KEY) || "{}"));
    setLoaded(true);
  }, []);
  useEffect(() => {
    if (loaded && ref.current) ref.current.innerHTML = notes[key] ?? "";
  }, [key, loaded]); // eslint-disable-line react-hooks/exhaustive-deps

  const save = () => {
    const html = ref.current?.innerHTML ?? "";
    const next = { ...notes };
    if (html.replace(/<[^>]*>|&nbsp;/g, "").trim()) next[key] = html;
    else delete next[key];
    setNotes(next);
    localStorage.setItem(KEY, JSON.stringify(next));
  };
  const cmd = (c: string, v?: string) => {
    ref.current?.focus();
    document.execCommand("styleWithCSS", false, "true");
    document.execCommand(c, false, v);
    save();
  };
  const resolve = (c: string) => getComputedStyle(document.documentElement).getPropertyValue(c.slice(4, -1)).trim() || c;
  const noted = Object.keys(notes).map((k) => new Date(k + "T00:00"));

  return (
    <AppShell title="Calendar">
      <div className="rounded-3xl bg-card p-2 shadow-soft">
        <Calendar
          mode="single"
          locale={{ en: enGB, ru, be }[lang]}
          selected={date}
          onSelect={(d) => d && setDate(d)}
          modifiers={{ noted }}
          modifiersClassNames={{ noted: "font-bold underline decoration-primary decoration-2 underline-offset-4" }}
          className="mx-auto pointer-events-auto"
        />
      </div>

      <section className="mt-4 rounded-3xl bg-card p-4 shadow-soft">
        <div className="mb-2 flex items-center justify-between">
          <h2 className="font-bold text-primary">{date.toLocaleDateString(lang, { day: "numeric", month: "long" })}</h2>
          <button onClick={() => { if (ref.current) ref.current.innerHTML = ""; save(); }} className="text-muted-foreground"><Trash2 className="h-4 w-4" /></button>
        </div>
        <div className="mb-3 flex flex-wrap items-center gap-1.5">
          {[{ c: "bold", I: Bold }, { c: "italic", I: Italic }, { c: "underline", I: Underline }].map(({ c, I }) => (
            <button key={c} onMouseDown={(e) => { e.preventDefault(); cmd(c); }} className="grid h-8 w-8 place-items-center rounded-lg bg-secondary text-secondary-foreground"><I className="h-4 w-4" /></button>
          ))}
          <select onChange={(e) => cmd("fontName", e.target.value)} className="h-8 rounded-lg bg-secondary px-2 text-sm" defaultValue="">
            <option value="" disabled>{t("Font")}</option>
            {fonts.map((f) => <option key={f.value} value={f.value} style={{ fontFamily: f.value }}>{f.label}</option>)}
          </select>
          {sizes.map((s) => (
            <button key={s.v} onMouseDown={(e) => { e.preventDefault(); cmd("fontSize", s.v); }} className="h-8 min-w-8 rounded-lg bg-secondary px-2 text-xs font-bold text-secondary-foreground">{s.l}</button>
          ))}
          {colors.map((c) => (
            <button key={c} onMouseDown={(e) => { e.preventDefault(); cmd("foreColor", resolve(c)); }} className="h-6 w-6 rounded-full border-2 border-card shadow" style={{ background: c }} aria-label={t("colour")} />
          ))}
        </div>
        <div
          ref={ref}
          contentEditable
          suppressContentEditableWarning
          onInput={save}
          data-placeholder={t("I have planted radishes, waiting for the first sprouts…")}
          className="min-h-36 rounded-2xl bg-muted p-3 outline-none empty:before:text-muted-foreground empty:before:content-[attr(data-placeholder)]"
        />
      </section>
    </AppShell>
  );
}
