import { WIFI_CONFIG } from "./wifi-config";

export type WifiNetwork = { ssid: string; rssi: number; secured: boolean };
/** Integration seam for a future native wrapper; the current app uses manual settings. */
export interface WifiAdapter {
  scan?: () => Promise<WifiNetwork[]>;
  originalNetwork(): Promise<string | null>;
  connect(ssid: string, password: string): Promise<void>;
  reconnect(ssid: string): Promise<void>;
  send(ssid: string, password: string, signal: AbortSignal): Promise<void>;
}
export function sortNetworks(networks: WifiNetwork[]) {
  return networks.filter(n => n.ssid.length > 0).sort((a, b) => b.rssi - a.rssi);
}
export class WifiSetupError extends Error {
  constructor(public code: "timeout" | "response" | "network" | "hotspot" | "password" | "reconnect") { super(code); }
}
export async function sendWifiConfiguration(ssid: string, password: string, signal: AbortSignal, request: typeof fetch = fetch) {
  const controller = new AbortController();
  const cancel = () => controller.abort();
  signal.addEventListener("abort", cancel, { once: true });
  if (signal.aborted) cancel();
  let timedOut = false;
  const timer = setTimeout(() => { timedOut = true; controller.abort(); }, WIFI_CONFIG.timeoutMs);
  try {
    const response = await request(WIFI_CONFIG.endpoint, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ssid, password }), signal: controller.signal,
      credentials: "omit", redirect: "error",
    });
    if (!response.ok) throw new WifiSetupError("response");
  } catch (error) {
    if (signal.aborted) throw error;
    if (error instanceof WifiSetupError) throw error;
    throw new WifiSetupError(timedOut ? "timeout" : "network");
  } finally {
    clearTimeout(timer);
    signal.removeEventListener("abort", cancel);
  }
}
/** Confirm an explicit Firebase flag, never infer success from old sensor readings. */
export function deviceOnline(root: Record<string, unknown>): boolean {
  const systems = root["plant_systems"];
  const system = (systems && typeof systems === "object" ? Object.values(systems)[0] : null) ?? root["device"];
  if (!system || typeof system !== "object") return false;
  const values = system as Record<string, unknown>;
  return values["linked"] === true || values["connected"] === true;
}
export function setupErrorText(error: unknown) {
  const code = error instanceof WifiSetupError ? error.code : "network";
  return {
    timeout: "The device did not respond within 10 seconds. Check the hotspot and retry.",
    response: "The ESP32 rejected the configuration. Check its firmware and retry.",
    network: "Cannot reach the ESP32. Check the hotspot connection. Your browser may block local HTTP; use a native app or a local HTTP setup page.",
    hotspot: "Device hotspot not found. Turn on the ESP32 and retry.",
    password: "The hotspot password was rejected. Check the device settings and retry.",
    reconnect: "Could not reconnect to your original network. Reconnect in Wi-Fi settings, then retry verification.",
  }[code];
}
