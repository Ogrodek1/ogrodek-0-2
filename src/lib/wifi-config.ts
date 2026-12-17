/** Device firmware defaults. These are not account credentials. */
export const WIFI_CONFIG = {
  hotspotSsid: "ESP32_Config",
  hotspotPassword: "12345678",
  endpoint: "http://192.168.4.1/config",
  timeoutMs: 10_000,
} as const;
