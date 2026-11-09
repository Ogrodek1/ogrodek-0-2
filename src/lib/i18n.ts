import { useSyncExternalStore } from "react";

export type Lang = "en" | "ru" | "be";
const KEY = "sprout-lang";

// English text is the key; missing entries fall back to English.
const DICT: Record<Exclude<Lang, "en">, Record<string, string>> = {
  ru: {
    Stats: "Статистика", AI: "ИИ", Lessons: "Уроки", Notes: "Заметки", Profile: "Профиль",
    Statistics: "Статистика", "AI helper": "ИИ-помощник", Calendar: "Календарь", Achievements: "Достижения",
    "Bluetooth: connected to": "Bluetooth: подключено к", "Bluetooth: not connected": "Bluetooth: не подключено",
    "Wi-Fi: connected": "Wi-Fi: подключено", "Wi-Fi: not connected": "Wi-Fi: не подключено", device: "устройство",
    "No Wi-Fi connection — showing last known readings": "Нет Wi-Fi — показаны последние данные", "No Wi-Fi connection": "Нет подключения к Wi-Fi",
    "Device linked": "Устройство подключено", "No device linked yet": "Устройство ещё не подключено",
    Optimal: "Оптимально", "Slightly off": "Немного не так", "Needs care": "Нужен уход",
    "Plant mode": "Режим растения", Default: "По умолчанию", Radishes: "Редис", Cactus: "Кактус", Automatic: "Автоматический",
    Soil: "Почва", Temp: "Темп.", Humidity: "Влажность", Light: "Свет", Water: "Вода",
    "Showing sample data until the database is connected.": "Показаны примерные данные, пока база не подключена.",
    "Bluetooth isn't supported in this browser. Try Chrome on Android or desktop.": "Bluetooth не поддерживается в этом браузере. Попробуйте Chrome на Android или компьютере.",
    "Connected to": "Подключено к", "Couldn't connect": "Не удалось подключиться",
    "Wi-Fi details sent to your device": "Данные Wi-Fi отправлены на устройство", "Couldn't send": "Не удалось отправить",
    Link: "Связать", "Link your device": "Подключите устройство", Device: "Устройство", connected: "подключено",
    "Step 1: connect via Bluetooth": "Шаг 1: подключитесь по Bluetooth", Connect: "Подключить",
    "Step 2: enter your Wi-Fi name and password.": "Шаг 2: введите имя и пароль Wi-Fi.",
    "Wi-Fi network name": "Имя сети Wi-Fi", "Wi-Fi password": "Пароль Wi-Fi", "Sending…": "Отправка…", "Send to device": "Отправить на устройство",
    "Introduction to gardening": "Введение в садоводство", "What plants need": "Что нужно растениям", "Choosing a pot": "Выбор горшка",
    "Soil basics": "Основы почвы", "First seeds": "Первые семена", Checkpoint: "Проверка", "Watering wisely": "Разумный полив",
    "Thirsty or not?": "Хочет пить или нет?", Drainage: "Дренаж", "Light & seasons": "Свет и сезоны", "Sun vs shade": "Солнце или тень",
    "Grow lights": "Фитолампы", "Winter care": "Уход зимой", "Daily facts are a premium feature 🌱": "Ежедневные факты — премиум-функция 🌱",
    "Fact of the day": "Факт дня", Premium: "Премиум", unlocked: "открыто", "Lesson:": "Урок:",
    Font: "Шрифт", colour: "цвет", "I have planted radishes, waiting for the first sprouts…": "Я посадил редис, жду первых ростков…",
    "Coming soon": "Скоро", "Your personal plant assistant is growing. Check back soon!": "Ваш личный помощник по растениям растёт. Загляните позже!",
    "Green thumb": "Зелёные руки", "Linked your first device": "Подключил первое устройство", Champion: "Чемпион", "7-day care streak": "7 дней ухода подряд",
    Scholar: "Учёный", "Finished 2 lessons": "Прошёл 2 урока", Harvester: "Урожай", "Grew radishes": "Вырастил редис",
    "On fire": "В ударе", "30-day streak": "30 дней подряд", Diarist: "Летописец", "Wrote 10 notes": "Написал 10 заметок",
    Avatar: "Аватар", "Rank: Novice": "Ранг: Новичок", "Most used stats": "Главные показатели", "See all": "Все",
    Settings: "Настройки", Name: "Имя", Language: "Язык", Login: "Логин", "New password": "Новый пароль",
    "Linked email": "Привязанная почта", "Settings saved": "Настройки сохранены", Save: "Сохранить",
  },
  be: {
    Stats: "Статыстыка", AI: "ШІ", Lessons: "Урокі", Notes: "Нататкі", Profile: "Профіль",
    Statistics: "Статыстыка", "AI helper": "ШІ-памочнік", Calendar: "Каляндар", Achievements: "Дасягненні",
    "Bluetooth: connected to": "Bluetooth: падключана да", "Bluetooth: not connected": "Bluetooth: не падключана",
    "Wi-Fi: connected": "Wi-Fi: падключана", "Wi-Fi: not connected": "Wi-Fi: не падключана", device: "прылада",
    "No Wi-Fi connection — showing last known readings": "Няма Wi-Fi — паказаны апошнія даныя", "No Wi-Fi connection": "Няма падключэння да Wi-Fi",
    "Device linked": "Прылада падключана", "No device linked yet": "Прылада яшчэ не падключана",
    Optimal: "Аптымальна", "Slightly off": "Крыху не так", "Needs care": "Патрэбны догляд",
    "Plant mode": "Рэжым расліны", Default: "Па змаўчанні", Radishes: "Радыска", Cactus: "Кактус", Automatic: "Аўтаматычны",
    Soil: "Глеба", Temp: "Тэмп.", Humidity: "Вільготнасць", Light: "Святло", Water: "Вада",
    "Showing sample data until the database is connected.": "Паказаны прыкладныя даныя, пакуль база не падключана.",
    "Bluetooth isn't supported in this browser. Try Chrome on Android or desktop.": "Bluetooth не падтрымліваецца ў гэтым браўзеры. Паспрабуйце Chrome на Android ці камп'ютары.",
    "Connected to": "Падключана да", "Couldn't connect": "Не ўдалося падключыцца",
    "Wi-Fi details sent to your device": "Даныя Wi-Fi адпраўлены на прыладу", "Couldn't send": "Не ўдалося адправіць",
    Link: "Звязаць", "Link your device": "Падключыце прыладу", Device: "Прылада", connected: "падключана",
    "Step 1: connect via Bluetooth": "Крок 1: падключыцеся па Bluetooth", Connect: "Падключыць",
    "Step 2: enter your Wi-Fi name and password.": "Крок 2: увядзіце назву і пароль Wi-Fi.",
    "Wi-Fi network name": "Назва сеткі Wi-Fi", "Wi-Fi password": "Пароль Wi-Fi", "Sending…": "Адпраўка…", "Send to device": "Адправіць на прыладу",
    "Introduction to gardening": "Уводзіны ў садоўніцтва", "What plants need": "Што патрэбна раслінам", "Choosing a pot": "Выбар гаршка",
    "Soil basics": "Асновы глебы", "First seeds": "Першае насенне", Checkpoint: "Праверка", "Watering wisely": "Разумны паліў",
    "Thirsty or not?": "Хоча піць ці не?", Drainage: "Дрэнаж", "Light & seasons": "Святло і сезоны", "Sun vs shade": "Сонца ці цень",
    "Grow lights": "Фіталямпы", "Winter care": "Догляд зімой", "Daily facts are a premium feature 🌱": "Штодзённыя факты — прэміум-функцыя 🌱",
    "Fact of the day": "Факт дня", Premium: "Прэміум", unlocked: "адкрыта", "Lesson:": "Урок:",
    Font: "Шрыфт", colour: "колер", "I have planted radishes, waiting for the first sprouts…": "Я пасадзіў радыску, чакаю першых парасткаў…",
    "Coming soon": "Хутка", "Your personal plant assistant is growing. Check back soon!": "Ваш асабісты памочнік па раслінах расце. Зазірніце пазней!",
    "Green thumb": "Зялёныя рукі", "Linked your first device": "Падключыў першую прыладу", Champion: "Чэмпіён", "7-day care streak": "7 дзён догляду запар",
    Scholar: "Вучоны", "Finished 2 lessons": "Прайшоў 2 урокі", Harvester: "Ураджай", "Grew radishes": "Вырасціў радыску",
    "On fire": "У ўдары", "30-day streak": "30 дзён запар", Diarist: "Летапісец", "Wrote 10 notes": "Напісаў 10 нататак",
    Avatar: "Аватар", "Rank: Novice": "Ранг: Навічок", "Most used stats": "Галоўныя паказчыкі", "See all": "Усе",
    Settings: "Налады", Name: "Імя", Language: "Мова", Login: "Лагін", "New password": "Новы пароль",
    "Linked email": "Прывязаная пошта", "Settings saved": "Налады захаваны", Save: "Захаваць",
  },
};

/** Feature modules register their own strings (all three languages). */
export function addTranslations(extra: Record<Exclude<Lang, "en">, Record<string, string>>) {
  Object.assign(DICT.ru, extra.ru);
  Object.assign(DICT.be, extra.be);
}

let lang: Lang = "en";
const subs = new Set<() => void>();

export function translate(text: string, l: Lang = lang): string {
  return l === "en" ? text : DICT[l][text] ?? text;
}

export function setLang(l: Lang) {
  lang = l;
  if (typeof window !== "undefined") {
    localStorage.setItem(KEY, l);
    document.documentElement.lang = l;
  }
  subs.forEach((f) => f());
}

/** Call from useEffect once on the client. */
export function loadSavedLang() {
  const saved = localStorage.getItem(KEY);
  if (saved === "ru" || saved === "be" || saved === "en") setLang(saved);
}

export function useLang(): Lang {
  return useSyncExternalStore(
    (f) => { subs.add(f); return () => subs.delete(f); },
    () => lang,
    () => "en",
  );
}

export function useT() {
  const l = useLang();
  return (text: string) => translate(text, l);
}
