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

export const firebaseConfigured = true;

const num = (v: unknown, fb: number) => (typeof v === "number" ? v : typeof v === "string" && v !== "" && !isNaN(+v) ? +v : fb);

/**
 * Realtime Database layout:
 *   device/sensors {soilMoisture, temperature, humidity, light, waterLevel}  (read)
 *   device/connected  boolean                                               (read)
 *   device/mode, device/modeName, device/modeRanges                         (written by app)
 *   modes/{id}        {name, ranges:{<sensor>:{min,max}}}                   (optional, read)
 */
export function usePlantData() {
  const [sensors, setSensors] = useState<Sensors>(DEMO_SENSORS);
  const [connected, setConnected] = useState(false);
  const [modes, setModes] = useState<Mode[]>(DEMO_MODES);
  const [modeId, setModeIdState] = useState("default");

  useEffect(() => {
    let alive = true;
    const load = async () => {
      try {
        const { readPlantDb } = await import("./firebase.functions");
        const root: any = await readPlantDb();
        if (!alive) return;
        const sys = Object.values((root?.plant_systems ?? {}) as Record<string, any>)[0] ?? root?.device ?? {};
        const s = sys.stats ?? sys.sensors;
        if (s) {
          setSensors((p) => ({
            soilMoisture: num(s.soil_moisture ?? s.soilMoisture, p.soilMoisture),
            temperature: num(s.temperature ?? s.temp, p.temperature),
            humidity: num(s.humidity, p.humidity),
            light: num(s.light_level ?? s.light, p.light),
            waterLevel: num(s.water_level ?? s.waterLevel, p.waterLevel),
          }));
        }
        if (sys.linked !== undefined) setConnected(Boolean(sys.linked));
        else if (s) setConnected(true);
        if (typeof sys.current_mode === "string") setModeIdState(sys.current_mode);
        if (root?.modes && typeof root.modes === "object") {
          setModes(Object.entries(root.modes as Record<string, Omit<Mode, "id">>).map(([id, m]) => ({ id, ...m })));
        }
      } catch (e) {
        console.error(e);
      }
    };
    const tick = () => { if (navigator.onLine) void load(); };
    tick();
    const t = setInterval(tick, 5000);
    window.addEventListener("online", tick);
    return () => { alive = false; clearInterval(t); window.removeEventListener("online", tick); };
  }, []);

  const setModeId = async (id: string) => {
    setModeIdState(id);
    const m = modes.find((x) => x.id === id);
    if (!m) return;
    try {
      const { writeModeDb } = await import("./firebase.functions");
      await writeModeDb({ data: { id: m.id, name: m.name, ranges: m.ranges } });
    } catch (e) {
      console.error(e);
    }
  };

  const mode = modes.find((m) => m.id === modeId) ?? modes[0] ?? DEMO_MODES[0]!;
  return { sensors, connected, setConnected, modes, mode, setModeId };
}
