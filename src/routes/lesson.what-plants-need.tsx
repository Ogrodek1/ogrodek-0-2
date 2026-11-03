import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { X, Check, Diamond, Droplet, Sun, Wind, Sprout, Music, Candy, Moon } from "lucide-react";
import { addTranslations, useT } from "@/lib/i18n";
import { rewardLesson, LESSON_REWARD } from "@/lib/crystals";
import { cn } from "@/lib/utils";

const LESSON_ID = "what-plants-need";

export const Route = createFileRoute("/lesson/what-plants-need")({
  head: () => ({
    meta: [
      { title: "Lesson 1: What plants need — Sprout" },
      { name: "description", content: "An interactive gardening lesson about light, water, air and nutrients." },
      { property: "og:title", content: "Lesson 1: What plants need — Sprout" },
      { property: "og:description", content: "Learn the four things every plant needs, with quizzes." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: LessonPage,
});

/* ---------- Minimal illustrations ---------- */
function PlantArt() {
  return (
    <svg viewBox="0 0 200 140" className="mx-auto h-36 w-auto" aria-hidden>
      <circle cx="160" cy="30" r="16" className="fill-warn/70" />
      <path d="M100 95 C100 70 100 60 100 45" className="stroke-primary" strokeWidth="4" fill="none" strokeLinecap="round" />
      <path d="M100 70 C80 70 70 55 72 45 C88 45 100 55 100 70Z" className="fill-good" />
      <path d="M100 58 C120 58 130 43 128 33 C112 33 100 43 100 58Z" className="fill-good/80" />
      <path d="M70 95 H130 L122 130 H78Z" className="fill-primary" />
      <rect x="66" y="90" width="68" height="10" rx="4" className="fill-primary/80" />
    </svg>
  );
}
function SunArt() {
  return (
    <svg viewBox="0 0 200 140" className="mx-auto h-36 w-auto" aria-hidden>
      <rect x="30" y="15" width="90" height="110" rx="10" className="fill-secondary stroke-primary" strokeWidth="3" />
      <line x1="75" y1="15" x2="75" y2="125" className="stroke-primary" strokeWidth="3" />
      <line x1="30" y1="70" x2="120" y2="70" className="stroke-primary" strokeWidth="3" />
      <circle cx="160" cy="40" r="18" className="fill-warn/80" />
      {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
        <line key={a} x1="160" y1="12" x2="160" y2="4" transform={`rotate(${a} 160 40)`} className="stroke-warn" strokeWidth="3" strokeLinecap="round" />
      ))}
      <path d="M140 60 L95 100" className="stroke-warn/60" strokeWidth="3" strokeDasharray="5 6" />
    </svg>
  );
}
function WaterArt() {
  return (
    <svg viewBox="0 0 200 140" className="mx-auto h-36 w-auto" aria-hidden>
      <rect x="20" y="70" width="160" height="60" rx="8" className="fill-warn/30" />
      <rect x="20" y="70" width="160" height="14" rx="6" className="fill-warn/50" />
      <path d="M100 30 L100 92" className="stroke-primary" strokeWidth="10" strokeLinecap="round" />
      <circle cx="100" cy="24" r="10" className="fill-primary" />
      <text x="118" y="92" className="fill-primary text-[12px] font-bold">2 cm</text>
      <path d="M40 40 C40 30 48 22 48 22 C48 22 56 30 56 40 A8 8 0 0 1 40 40Z" className="fill-crystal/70" />
    </svg>
  );
}
function RootsArt() {
  return (
    <svg viewBox="0 0 200 140" className="mx-auto h-36 w-auto" aria-hidden>
      <rect x="0" y="60" width="200" height="80" className="fill-warn/25" />
      <path d="M100 60 V20" className="stroke-primary" strokeWidth="4" strokeLinecap="round" />
      <path d="M100 35 C85 35 78 25 80 18 C92 18 100 25 100 35Z" className="fill-good" />
      <path d="M100 60 C100 85 90 95 80 120 M100 70 C110 90 120 100 130 118 M100 80 V130" className="stroke-primary/70" strokeWidth="3" fill="none" strokeLinecap="round" />
      {[[50, 90], [150, 85], [60, 125], [145, 128]].map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r="5" className="fill-good/60" />
      ))}
      <text x="22" y="80" className="fill-primary text-[10px] font-bold">N P K</text>
    </svg>
  );
}

/* ---------- Steps ---------- */
type Step =
  | { kind: "info"; art: () => React.JSX.Element; title: string; text: string }
  | { kind: "choice"; art?: () => React.JSX.Element; question: string; options: string[]; answer: number; explain: string }
  | { kind: "multi"; question: string; options: { label: string; icon: typeof Sun; ok: boolean }[]; explain: string };

const STEPS: Step[] = [
  { kind: "info", art: PlantArt, title: "Four things every plant needs", text: "Light, water, air and nutrients. Miss one, and even the toughest plant starts to struggle." },
  { kind: "info", art: SunArt, title: "Light is food", text: "Leaves turn sunlight into sugar. Most vegetables want 6 or more hours of direct sun a day." },
  { kind: "choice", art: SunArt, question: "Where would a tomato seedling grow best?", options: ["A sunny south-facing window", "A dark corner of the room", "A shelf in the bathroom"], answer: 0, explain: "Tomatoes love sun. A bright south window gives them the most light." },
  { kind: "info", art: WaterArt, title: "The finger test", text: "Push a finger 2 cm into the soil. Dry? Time to water. Still damp? Wait — too much water drowns the roots." },
  { kind: "choice", art: WaterArt, question: "The top 2 cm of soil feel damp. What do you do?", options: ["Water it anyway", "Wait a day or two", "Put it in the fridge"], answer: 1, explain: "Damp soil means the roots still have water. Overwatering is the #1 houseplant killer." },
  { kind: "info", art: RootsArt, title: "Air and nutrients", text: "Roots breathe too, so soil must be loose. Nutrients like nitrogen (N), phosphorus (P) and potassium (K) come from soil and fertiliser." },
  {
    kind: "multi",
    question: "Tap everything a plant really needs",
    options: [
      { label: "Light", icon: Sun, ok: true },
      { label: "Water", icon: Droplet, ok: true },
      { label: "Music", icon: Music, ok: false },
      { label: "Air", icon: Wind, ok: true },
      { label: "Nutrients", icon: Sprout, ok: true },
      { label: "Candy", icon: Candy, ok: false },
      { label: "Total darkness", icon: Moon, ok: false },
    ],
    explain: "Light, water, air and nutrients — the four essentials.",
  },
];
const QUESTIONS = STEPS.filter((s) => s.kind !== "info").length;

function LessonPage() {
  const t = useT();
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<number[]>([]);
  const [checked, setChecked] = useState(false);
  const [correct, setCorrect] = useState(0);
  const [finished, setFinished] = useState(false);
  const [granted, setGranted] = useState(false);

  const step = STEPS[i]!;
  const progress = ((finished ? STEPS.length : i) / STEPS.length) * 100;

  const isRight =
    step.kind === "choice" ? picked[0] === step.answer
    : step.kind === "multi" ? step.options.every((o, k) => o.ok === picked.includes(k))
    : true;

  function next() {
    if (step.kind !== "info" && !checked) {
      setChecked(true);
      if (isRight) setCorrect((c) => c + 1);
      return;
    }
    setPicked([]);
    setChecked(false);
    if (i + 1 < STEPS.length) setI(i + 1);
    else {
      setFinished(true);
      setGranted(rewardLesson(LESSON_ID));
    }
  }

  function toggle(k: number) {
    if (checked) return;
    if (step.kind === "choice") setPicked([k]);
    else setPicked((p) => (p.includes(k) ? p.filter((x) => x !== k) : [...p, k]));
  }

  return (
    <div className="mx-auto flex min-h-screen max-w-md flex-col bg-background px-5 py-4">
      <div className="mb-6 flex items-center gap-3">
        <Link to="/lessons" aria-label={t("Close lesson")} className="text-muted-foreground"><X className="h-6 w-6" /></Link>
        <div className="h-3 flex-1 overflow-hidden rounded-full bg-secondary">
          <div className="h-full rounded-full bg-good transition-all duration-500" style={{ width: `${progress}%` }} />
        </div>
      </div>

      {finished ? (
        <div className="flex flex-1 flex-col items-center justify-center text-center animate-in fade-in zoom-in-95">
          <PlantArt />
          <h1 className="mt-4 text-2xl font-bold text-primary">{t("Lesson complete!")}</h1>
          <p className="mt-1 text-muted-foreground">{t("What plants need")}</p>
          <div className="mt-6 grid w-full grid-cols-2 gap-3">
            <div className="rounded-3xl bg-card p-4 shadow-soft">
              <p className="text-xs text-muted-foreground">{t("Correct answers")}</p>
              <p className="text-2xl font-bold text-primary">{correct}/{QUESTIONS}</p>
            </div>
            <div className="rounded-3xl bg-card p-4 shadow-soft">
              <p className="text-xs text-muted-foreground">{t("Accuracy")}</p>
              <p className="text-2xl font-bold text-primary">{Math.round((correct / QUESTIONS) * 100)}%</p>
            </div>
          </div>
          <div className="mt-3 flex w-full items-center justify-center gap-2 rounded-3xl bg-secondary p-4 font-bold text-secondary-foreground">
            <Diamond className="h-6 w-6 fill-crystal/30 text-crystal" />
            {granted ? `+${LESSON_REWARD} ${t("crystals")}` : t("Reward already collected")}
          </div>
          <Link to="/lessons" className="mt-8 w-full rounded-2xl border-b-4 border-primary bg-good py-3 font-bold text-primary-foreground">
            {t("Continue")}
          </Link>
        </div>
      ) : (
        <div key={i} className="flex flex-1 flex-col animate-in fade-in slide-in-from-right-4">
          {"art" in step && step.art && <div className="mb-4 rounded-3xl bg-card p-4 shadow-soft"><step.art /></div>}
          {step.kind === "info" && (
            <>
              <h1 className="text-xl font-bold text-primary">{t(step.title)}</h1>
              <p className="mt-2 text-foreground/80">{t(step.text)}</p>
            </>
          )}
          {step.kind === "choice" && (
            <>
              <h1 className="mb-4 text-lg font-bold text-primary">{t(step.question)}</h1>
              <div className="flex flex-col gap-2">
                {step.options.map((o, k) => (
                  <button key={o} onClick={() => toggle(k)} className={cn(
                    "rounded-2xl border-2 border-b-4 bg-card px-4 py-3 text-left font-semibold transition-colors",
                    checked && k === step.answer ? "border-good bg-good/15" :
                    checked && picked.includes(k) ? "border-bad bg-bad/10" :
                    picked.includes(k) ? "border-primary bg-secondary" : "border-border",
                  )}>{t(o)}</button>
                ))}
              </div>
            </>
          )}
          {step.kind === "multi" && (
            <>
              <h1 className="mb-4 text-lg font-bold text-primary">{t(step.question)}</h1>
              <div className="grid grid-cols-2 gap-2">
                {step.options.map((o, k) => {
                  const on = picked.includes(k);
                  return (
                    <button key={o.label} onClick={() => toggle(k)} className={cn(
                      "flex flex-col items-center gap-1 rounded-2xl border-2 border-b-4 bg-card p-3 font-semibold transition-all active:scale-95",
                      checked && o.ok ? "border-good bg-good/15" :
                      checked && on ? "border-bad bg-bad/10" :
                      on ? "border-primary bg-secondary" : "border-border",
                    )}>
                      <o.icon className="h-7 w-7 text-primary" />
                      {t(o.label)}
                    </button>
                  );
                })}
              </div>
            </>
          )}
          <div className="flex-1" />
          {checked && step.kind !== "info" && (
            <div className={cn("mb-3 rounded-2xl p-3 text-sm font-semibold", isRight ? "bg-good/15 text-primary" : "bg-bad/10 text-bad")}>
              <span className="flex items-center gap-1">{isRight ? <Check className="h-4 w-4" /> : <X className="h-4 w-4" />}{t(isRight ? "Correct!" : "Not quite")}</span>
              <span className="font-normal text-foreground/80">{t(step.explain)}</span>
            </div>
          )}
          <button
            onClick={next}
            disabled={step.kind !== "info" && picked.length === 0}
            className="mt-4 w-full rounded-2xl border-b-4 border-primary bg-good py-3 font-bold text-primary-foreground transition-transform active:translate-y-0.5 disabled:opacity-40"
          >
            {t(step.kind === "info" || checked ? "Continue" : "Check")}
          </button>
        </div>
      )}
    </div>
  );
}

addTranslations({
  ru: {
    Crystals: "Кристаллы", crystals: "кристаллов", "Close lesson": "Закрыть урок",
    "Four things every plant needs": "Четыре вещи, нужные каждому растению",
    "Light, water, air and nutrients. Miss one, and even the toughest plant starts to struggle.": "Свет, вода, воздух и питание. Без любого из них даже самое выносливое растение начнёт страдать.",
    "Light is food": "Свет — это еда",
    "Leaves turn sunlight into sugar. Most vegetables want 6 or more hours of direct sun a day.": "Листья превращают солнечный свет в сахар. Большинству овощей нужно от 6 часов прямого солнца в день.",
    "Where would a tomato seedling grow best?": "Где лучше всего будет расти рассада томата?",
    "A sunny south-facing window": "На солнечном южном окне", "A dark corner of the room": "В тёмном углу комнаты", "A shelf in the bathroom": "На полке в ванной",
    "Tomatoes love sun. A bright south window gives them the most light.": "Томаты любят солнце. Южное окно даёт им больше всего света.",
    "The finger test": "Тест пальцем",
    "Push a finger 2 cm into the soil. Dry? Time to water. Still damp? Wait — too much water drowns the roots.": "Погрузите палец в почву на 2 см. Сухо? Пора поливать. Влажно? Подождите — избыток воды душит корни.",
    "The top 2 cm of soil feel damp. What do you do?": "Верхние 2 см почвы влажные. Что вы сделаете?",
    "Water it anyway": "Всё равно полью", "Wait a day or two": "Подожду день-два", "Put it in the fridge": "Поставлю в холодильник",
    "Damp soil means the roots still have water. Overwatering is the #1 houseplant killer.": "Влажная почва — значит, воды корням хватает. Перелив — главный враг комнатных растений.",
    "Air and nutrients": "Воздух и питание",
    "Roots breathe too, so soil must be loose. Nutrients like nitrogen (N), phosphorus (P) and potassium (K) come from soil and fertiliser.": "Корни тоже дышат, поэтому почва должна быть рыхлой. Азот (N), фосфор (P) и калий (K) растения получают из почвы и удобрений.",
    "Tap everything a plant really needs": "Отметьте всё, что действительно нужно растению",
    Music: "Музыка", Air: "Воздух", Nutrients: "Питание", Candy: "Конфеты", "Total darkness": "Полная темнота",
    "Light, water, air and nutrients — the four essentials.": "Свет, вода, воздух и питание — четыре основы.",
    "Lesson complete!": "Урок пройден!", "Correct answers": "Верных ответов", Accuracy: "Точность",
    "Reward already collected": "Награда уже получена", Continue: "Продолжить", Check: "Проверить",
    "Correct!": "Верно!", "Not quite": "Не совсем",
  },
  be: {
    Crystals: "Крышталі", crystals: "крышталяў", "Close lesson": "Закрыць урок",
    "Four things every plant needs": "Чатыры рэчы, патрэбныя кожнай расліне",
    "Light, water, air and nutrients. Miss one, and even the toughest plant starts to struggle.": "Святло, вада, паветра і харчаванне. Без любога з іх нават самая трывалая расліна пачне пакутаваць.",
    "Light is food": "Святло — гэта ежа",
    "Leaves turn sunlight into sugar. Most vegetables want 6 or more hours of direct sun a day.": "Лісце ператварае сонечнае святло ў цукар. Большасці гародніны трэба ад 6 гадзін прамога сонца ў дзень.",
    "Where would a tomato seedling grow best?": "Дзе лепш за ўсё будзе расці расада тамата?",
    "A sunny south-facing window": "На сонечным паўднёвым акне", "A dark corner of the room": "У цёмным куце пакоя", "A shelf in the bathroom": "На паліцы ў ванным пакоі",
    "Tomatoes love sun. A bright south window gives them the most light.": "Таматы любяць сонца. Паўднёвае акно дае ім найбольш святла.",
    "The finger test": "Тэст пальцам",
    "Push a finger 2 cm into the soil. Dry? Time to water. Still damp? Wait — too much water drowns the roots.": "Апусціце палец у глебу на 2 см. Суха? Час паліваць. Вільготна? Пачакайце — лішак вады душыць карані.",
    "The top 2 cm of soil feel damp. What do you do?": "Верхнія 2 см глебы вільготныя. Што вы зробіце?",
    "Water it anyway": "Усё роўна палью", "Wait a day or two": "Пачакаю дзень-два", "Put it in the fridge": "Пастаўлю ў халадзільнік",
    "Damp soil means the roots still have water. Overwatering is the #1 houseplant killer.": "Вільготная глеба — значыць, вады каранням хапае. Перапаліў — галоўны вораг пакаёвых раслін.",
    "Air and nutrients": "Паветра і харчаванне",
    "Roots breathe too, so soil must be loose. Nutrients like nitrogen (N), phosphorus (P) and potassium (K) come from soil and fertiliser.": "Карані таксама дыхаюць, таму глеба павінна быць рыхлай. Азот (N), фосфар (P) і калій (K) расліны атрымліваюць з глебы і ўгнаенняў.",
    "Tap everything a plant really needs": "Адзначце ўсё, што сапраўды патрэбна расліне",
    Music: "Музыка", Air: "Паветра", Nutrients: "Харчаванне", Candy: "Цукеркі", "Total darkness": "Поўная цемра",
    "Light, water, air and nutrients — the four essentials.": "Святло, вада, паветра і харчаванне — чатыры асновы.",
    "Lesson complete!": "Урок пройдзены!", "Correct answers": "Правільных адказаў", Accuracy: "Дакладнасць",
    "Reward already collected": "Узнагарода ўжо атрымана", Continue: "Працягнуць", Check: "Праверыць",
    "Correct!": "Правільна!", "Not quite": "Не зусім",
  },
});
