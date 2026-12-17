import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { WifiProvisioning } from "@/components/WifiProvisioning";
import { deviceOnline, sendWifiConfiguration, sortNetworks } from "@/lib/wifi-provisioning";
import { WIFI_CONFIG } from "@/lib/wifi-config";
import { translate } from "@/lib/i18n";

const { read } = vi.hoisted(() => ({ read: vi.fn() }));
vi.mock("@tanstack/react-start", () => ({ useServerFn: () => read }));
vi.mock("@/lib/firebase.functions", () => ({ readPlantDb: vi.fn() }));
afterEach(() => { cleanup(); vi.unstubAllGlobals(); vi.restoreAllMocks(); vi.useRealTimers(); read.mockReset(); });

describe("Wi-Fi provisioning", () => {
  it("sorts visible networks strongest first without changing the scan results", () => {
    const networks = [{ ssid: "Weak", rssi: -85, secured: false }, { ssid: "Strong", rssi: -30, secured: true }];
    expect(sortNetworks(networks).map(n => n.ssid)).toEqual(["Strong", "Weak"]);
    expect(networks[0]?.ssid).toBe("Weak");
  });
  it("posts credentials only to the configured ESP32 endpoint", async () => {
    const request = vi.fn().mockResolvedValue({ ok: true });
    await sendWifiConfiguration("My network", "example-password", new AbortController().signal, request);
    expect(request).toHaveBeenCalledWith(WIFI_CONFIG.endpoint, expect.objectContaining({ method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ssid: "My network", password: "example-password" }), redirect: "error", credentials: "omit" }));
  });
  it("rejects an ESP32 error response", async () => {
    await expect(sendWifiConfiguration("Home", "", new AbortController().signal, vi.fn().mockResolvedValue({ ok: false }))).rejects.toMatchObject({ code: "response" });
  });
  it("times out after 10 seconds", async () => {
    vi.useFakeTimers();
    const request = vi.fn((_url: RequestInfo | URL, options?: RequestInit) => new Promise<Response>((_resolve, reject) => options?.signal?.addEventListener("abort", () => reject(new Error("aborted")))));
    const promise = sendWifiConfiguration("Home", "", new AbortController().signal, request);
    const assertion = expect(promise).rejects.toMatchObject({ code: "timeout" });
    await vi.advanceTimersByTimeAsync(10_000); await assertion;
  });
  it("does not infer a Firebase connection from sensors or truthy text", () => {
    expect(deviceOnline({ plant_systems: { test: { stats: { temperature: 24 }, linked: false } } })).toBe(false);
    expect(deviceOnline({ plant_systems: { test: { linked: "false" } } })).toBe(false);
    expect(deviceOnline({ plant_systems: { test: { linked: true } } })).toBe(true);
  });
  it("offers manual setup and keeps passwords hidden until requested", () => {
    render(<WifiProvisioning />);
    fireEvent.click(screen.getByRole("button", { name: "Connect device" }));
    fireEvent.click(screen.getByRole("button", { name: "Scan Wi-Fi" }));
    expect(screen.getByText("Wi-Fi scanning is not available here. Enter your network name manually.")).toBeVisible();
    expect(screen.getByRole("button", { name: "Next: enter password" })).toBeDisabled();
    fireEvent.change(screen.getByLabelText("Wi-Fi network name"), { target: { value: "Home" } });
    fireEvent.click(screen.getByRole("button", { name: "Next: enter password" }));
    expect(screen.getByLabelText("Wi-Fi password")).toHaveAttribute("type", "password");
    fireEvent.click(screen.getByRole("button", { name: "Show password" }));
    expect(screen.getByLabelText("Wi-Fi password")).toHaveAttribute("type", "text");
    fireEvent.click(screen.getByRole("button", { name: "Next: connect to device hotspot" }));
    expect(screen.getByRole("button", { name: "Send configuration" })).toBeDisabled();
    fireEvent.click(screen.getByLabelText("I connected to the device hotspot"));
    expect(screen.getByRole("button", { name: "Send configuration" })).toBeEnabled();
  });
  it("does not show setup complete after send until a fresh Firebase confirmation", async () => {
    read.mockResolvedValue({ plant_systems: { test: { linked: false } } });
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true }));
    render(<WifiProvisioning />);
    fireEvent.click(screen.getByRole("button", { name: "Connect device" }));
    fireEvent.change(screen.getByLabelText("Wi-Fi network name"), { target: { value: "Home" } });
    fireEvent.click(screen.getByRole("button", { name: "Next: enter password" }));
    fireEvent.click(screen.getByRole("button", { name: "Next: connect to device hotspot" }));
    fireEvent.click(screen.getByLabelText("I connected to the device hotspot"));
    fireEvent.click(screen.getByRole("button", { name: "Send configuration" }));
    await screen.findByText("Configuration sent, device is connecting…");
    expect(read).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "I reconnected — verify device" }));
    await waitFor(() => expect(read).toHaveBeenCalled());
    expect(screen.queryByText("Device is online — setup complete!")).not.toBeInTheDocument();
    vi.unstubAllGlobals();
  });
  it("provides translations for every error", () => {
    for (const text of ["Connect device", "Retry verification", "Device is online — setup complete!", "ESP32 only supports 2.4GHz networks — make sure the selected network is 2.4GHz."]) {
      expect(translate(text, "ru")).not.toBe(text); expect(translate(text, "be")).not.toBe(text);
    }
  });
});
