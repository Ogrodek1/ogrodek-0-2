import { useEffect, useState } from "react";

export type SensorKey = "soilMoisture" | "temperature" | "humidity" | "light" | "waterLevel";
export type Range = { min: number; max: number };
export type Mode = { id: string; name: string; ranges: Record<SensorKey, Range> };
export type Sensors = Record<SensorKey, number>;

export const SENSORS: { key: SensorKey; label: string; unit: string; max: number }[] = [
  { key: "soilMoisture", label: "Soil", unit: "%", max: 100 },
  { key: "temperature", label: "Temp", unit: "°C", max: 40 },
  { key: "humidity", label: "Humidity", unit: "%", max: 100 },
  { key: "light", label: "Light", unit: "%", max: 100 },
  { key: "waterLevel", label: "Water", unit: "%", max: 100 },
];

/** green = within range, orange = up to 20% of range outside, red = further. */
export function levelStatus(value: number, r: Range): "good" | "warn" | "bad" {
  if (value >= r.min && value <= r.max) return "good";
  const span = Math.max(r.max - r.min, 1);
  const off = value < r.min ? r.min - value : value - r.max;
  return off <= span * 0.2 ? "warn" : "bad";
}

const DEMO_MODES: Mode[] = [
  { id: "default", name: "Default", ranges: { soilMoisture: { min: 40, max: 70 }, temperature: { min: 18, max: 26 }, humidity: { min: 40, max: 70 }, light: { min: 40, max: 75 }, waterLevel: { min: 30, max: 100 } } },
  { id: "radishes", name: "Radishes", ranges: { soilMoisture: { min: 55, max: 80 }, temperature: { min: 15, max: 22 }, humidity: { min: 50, max: 75 }, light: { min: 65, max: 95 }, waterLevel: { min: 45, max: 100 } } },
  { id: "cactus", name: "Cactus", ranges: { soilMoisture: { min: 10, max: 30 }, temperature: { min: 20, max: 32 }, humidity: { min: 10, max: 40 }, light: { min: 70, max: 100 }, waterLevel: { min: 10, max: 100 } } },
];
const DEMO_SENSORS: Sensors = { soilMoisture: 58, temperature: 24, humidity: 33, light: 81, waterLevel: 12 };

const cfg = {
  apiKey: import.meta.env["VITE_FIREBASE_API_KEY"] as string | undefined,
  authDomain: import.meta.env["VITE_FIREBASE_AUTH_DOMAIN"] as string | undefined,
  databaseURL: import.meta.env["VITE_FIREBASE_DATABASE_URL"] as string | undefined,
  projectId: import.meta.env["VITE_FIREBASE_PROJECT_ID"] as string | undefined,
};
export const firebaseConfigured = Boolean(cfg.apiKey && cfg.databaseURL);

async function db() {
  const { initializeApp, getApps } = await import("firebase/app");
  const d = await import("firebase/database");
  const app = getApps()[0] ?? initializeApp(cfg as Record<string, string>);
  return { d, database: d.getDatabase(app) };
}

/**
 * Realtime Database layout:
 *   device/sensors {soilMoisture, temperature, humidity, light, waterLevel}
 *   device/connected  boolean
 *   device/mode       mode id
 *   modes/{id}        {name, ranges:{<sensor>:{min,max}}}
 */
export function usePlantData() {
  const [sensors, setSensors] = useState<Sensors>(DEMO_SENSORS);
  const [connected, setConnected] = useState(false);
  const [modes, setModes] = useState<Mode[]>(DEMO_MODES);
  const [modeId, setModeIdState] = useState("default");

  useEffect(() => {
    if (!firebaseConfigured) return;
    const offs: (() => void)[] = [];
    db().then(({ d, database }) => {
      offs.push(d.onValue(d.ref(database, "device/sensors"), (s) => s.exists() && setSensors(s.val())));
      offs.push(d.onValue(d.ref(database, "device/connected"), (s) => setConnected(Boolean(s.val()))));
      offs.push(d.onValue(d.ref(database, "device/mode"), (s) => s.exists() && setModeIdState(s.val())));
      offs.push(
        d.onValue(d.ref(database, "modes"), (s) => {
          const v = s.val() as Record<string, Omit<Mode, "id">> | null;
          if (v) setModes(Object.entries(v).map(([id, m]) => ({ id, ...m })));
        }),
      );
    });
    return () => offs.forEach((o) => o());
  }, []);

  const setModeId = async (id: string) => {
    setModeIdState(id);
    if (firebaseConfigured) {
      const { d, database } = await db();
      await d.set(d.ref(database, "device/mode"), id);
    }
  };

  const mode = modes.find((m) => m.id === modeId) ?? modes[0] ?? DEMO_MODES[0]!;
  return { sensors, connected, setConnected, modes, mode, setModeId };
}
