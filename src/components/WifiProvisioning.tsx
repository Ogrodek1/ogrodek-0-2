import { useEffect, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Check, Eye, EyeOff, Loader2, Lock, Wifi } from "lucide-react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "./ui/dialog";
import { useT } from "@/lib/i18n";
import { readPlantDb } from "@/lib/firebase.functions";
import { WIFI_CONFIG } from "@/lib/wifi-config";
import { deviceOnline, sendWifiConfiguration, setupErrorText, sortNetworks } from "@/lib/wifi-provisioning";
import type { WifiAdapter, WifiNetwork } from "@/lib/wifi-provisioning";
import "@/lib/wifi-translations";

const steps = ["Network", "Password", "Device hotspot", "Reconnect", "Done"];

export function WifiProvisioning({ adapter }: { adapter?: WifiAdapter }) {
  const t = useT();
  const read = useServerFn(readPlantDb);
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(0);
  const [ssid, setSsid] = useState("");
  const [password, setPassword] = useState("");
  const [visible, setVisible] = useState(false);
  const [networks, setNetworks] = useState<WifiNetwork[]>([]);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [hotspot, setHotspot] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const [verification, setVerification] = useState(0);
  const original = useRef<string | null>(null);
  const active = useRef<AbortController | null>(null);

  useEffect(() => () => active.current?.abort(), []);
  useEffect(() => {
    if (!open || step !== 4) return;
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout>;
    const deadline = Date.now() + 60_000;
    const end = setTimeout(() => {
      if (!cancelled) {
        cancelled = true;
        clearTimeout(timer);
        setError("Device is not online yet. Check its network, then retry verification.");
      }
    }, 60_000);
    const verify = async () => {
      try {
        if (navigator.onLine && deviceOnline(await read())) {
          if (!cancelled) { clearTimeout(end); setConfirmed(true); setError(""); }
          return;
        }
      } catch { /* Retry transient Firebase failures; never display raw responses. */ }
      if (cancelled) return;
      if (Date.now() >= deadline) setError("Device is not online yet. Check its network, then retry verification.");
      else timer = setTimeout(() => void verify(), 5000);
    };
    void verify();
    return () => { cancelled = true; clearTimeout(timer); clearTimeout(end); };
  }, [open, step, verification, read]);

  const changeOpen = (value: boolean) => {
    active.current?.abort(); active.current = null;
    setOpen(value); setBusy(false);
    if (!value) { setPassword(""); setVisible(false); }
    else { setStep(0); setSsid(""); setPassword(""); setMessage(""); setError(""); setNetworks([]); setHotspot(false); setConfirmed(false); original.current = null; }
  };
  const run = async (operation: (signal: AbortSignal) => Promise<void>) => {
    if (active.current) return;
    const controller = new AbortController(); active.current = controller;
    setBusy(true); setError("");
    try { await operation(controller.signal); }
    catch (e) { if (!controller.signal.aborted) setError(setupErrorText(e)); }
    finally { if (active.current === controller) { active.current = null; setBusy(false); } }
  };
  const scan = () => {
    if (!adapter?.scan) { setMessage("Wi-Fi scanning is not available here. Enter your network name manually."); return; }
    const scanNetworks = adapter.scan.bind(adapter);
    void run(async signal => {
      const results = sortNetworks(await scanNetworks());
      if (signal.aborted) return;
      setNetworks(results); setMessage(results.length ? "Select your home network." : "No networks found. Try again or enter the network name manually.");
    });
  };
  const restoreNative = async (signal: AbortSignal) => {
    if (!adapter || signal.aborted) return;
    setMessage("Reconnecting to your original network…");
    try {
      if (!original.current) throw new Error();
      await adapter.reconnect(original.current);
    } catch {
      if (!signal.aborted) setError("Could not reconnect to your original network. Reconnect in Wi-Fi settings, then retry verification.");
      return;
    }
    if (!signal.aborted) { setStep(4); setMessage(""); }
  };
  const sent = async (signal: AbortSignal) => {
    if (signal.aborted) return;
    setPassword(""); setStep(3); setMessage("");
    if (adapter) await restoreNative(signal);
  };
  const next = () => {
    setStep(2); setError(""); setMessage("");
    if (adapter) void run(async signal => {
      if (!original.current) original.current = await adapter.originalNetwork();
      await adapter.connect(WIFI_CONFIG.hotspotSsid, WIFI_CONFIG.hotspotPassword);
      if (signal.aborted) return;
      setHotspot(true); setMessage("Connected to device hotspot, sending configuration…");
      await adapter.send(ssid, password, signal);
      await sent(signal);
    });
  };
  const send = () => void run(async signal => {
    await (adapter ? adapter.send(ssid, password, signal) : sendWifiConfiguration(ssid, password, signal));
    await sent(signal);
  });
  const reconnect = () => {
    if (!adapter) { setStep(4); setError(""); return; }
    void run(restoreNative);
  };

  return <Dialog open={open} onOpenChange={changeOpen}>
    <DialogTrigger asChild><Button size="sm" className="rounded-full"><Wifi className="h-4 w-4" />{t("Connect device")}</Button></DialogTrigger>
    <DialogContent className="max-h-[90dvh] overflow-y-auto rounded-3xl">
      <DialogHeader><DialogTitle>{t("Connect device")}</DialogTitle><DialogDescription>{t("Give your plant device a home on your Wi-Fi.")}</DialogDescription></DialogHeader>
      <ol aria-label={t("Setup progress")} className="grid grid-cols-5 gap-1 text-center text-[10px]">
        {steps.map((label, i) => <li key={label} aria-current={step === i ? "step" : undefined} className={i <= step ? "text-primary" : "text-muted-foreground"}><span className={`mx-auto mb-1 grid h-7 w-7 place-items-center rounded-full ${i <= step ? "bg-secondary" : "bg-muted"}`}>{i < step ? <Check className="h-3 w-3" /> : i + 1}</span>{t(label)}</li>)}
      </ol>
      {step === 0 && <>
        <Button variant="secondary" disabled={busy} onClick={scan} className="rounded-full"><Wifi className="h-4 w-4" />{t("Scan Wi-Fi")}</Button>
        {!adapter && <p className="text-xs text-muted-foreground">{t("Web preview: enter the network manually and switch Wi-Fi in system settings. Automatic scanning and switching require a native app.")}</p>}
        {!!networks.length && <div role="group" aria-label={t("Nearby networks")} className="max-h-48 space-y-2 overflow-y-auto">{networks.map((network, index) => <button key={`${network.ssid}-${index}`} onClick={() => { setSsid(network.ssid); setStep(1); }} className="flex w-full items-center gap-2 rounded-2xl border border-border p-3 text-left"><Wifi className="h-4 w-4 shrink-0" /><span className="min-w-0 flex-1 break-all">{network.ssid}</span><span className="text-xs">{network.rssi} dBm · {t(network.secured ? "Secured" : "Open network")}</span>{network.secured && <Lock className="h-3 w-3 shrink-0" />}</button>)}</div>}
        <label htmlFor="setup-ssid" className="text-sm font-semibold">{t("Wi-Fi network name")}</label>
        <Input id="setup-ssid" value={ssid} maxLength={32} autoComplete="off" onChange={e => setSsid(e.target.value)} />
        <Button disabled={!ssid.trim() || busy} onClick={() => { setStep(1); setMessage(""); }} className="rounded-full">{t("Next: enter password")}</Button>
      </>}
      {step === 1 && <>
        <p className="break-all text-sm font-semibold">{ssid}</p>
        <label htmlFor="setup-password" className="text-sm font-semibold">{t("Wi-Fi password")}</label>
        <div className="flex gap-2"><Input id="setup-password" type={visible ? "text" : "password"} value={password} maxLength={64} autoComplete="off" onChange={e => setPassword(e.target.value)} /><Button variant="outline" size="icon" aria-label={t(visible ? "Hide password" : "Show password")} onClick={() => setVisible(!visible)}>{visible ? <EyeOff /> : <Eye />}</Button></div>
        <p className="text-xs text-muted-foreground">{t("Leave the password empty for an open network.")}</p>
        <p className="rounded-2xl bg-secondary p-3 text-xs">{t("ESP32 only supports 2.4GHz networks — make sure the selected network is 2.4GHz.")}</p>
        <Button onClick={next} disabled={busy} className="whitespace-normal rounded-full">{t("Next: connect to device hotspot")}</Button>
      </>}
      {step === 2 && <>
        {!adapter && <><p className="text-sm">{t("Open your phone’s Wi-Fi settings and connect to this device hotspot. Stay connected even if it has no internet, then return here.")}</p><div className="rounded-2xl bg-secondary p-4 text-sm"><p>{t("Device hotspot")}: <b>{WIFI_CONFIG.hotspotSsid}</b></p><p>{t("Hotspot password")}: <b>{WIFI_CONFIG.hotspotPassword}</b></p></div><label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={hotspot} onChange={e => setHotspot(e.target.checked)} />{t("I connected to the device hotspot")}</label><p className="text-xs text-muted-foreground">{t("HTTPS previews may block local HTTP requests. The ESP32 must allow this app’s origin and JSON POST requests (CORS). Never send your password to a cloud proxy.")}</p></>}
        <Button disabled={busy || !hotspot} onClick={send} className="rounded-full">{t(error ? "Retry" : "Send configuration")}</Button>
        {adapter && !hotspot && error && <Button onClick={next} disabled={busy}>{t("Retry")}</Button>}
      </>}
      {step === 3 && <>
        <p className="flex items-center gap-2 text-sm font-semibold text-good"><Check className="h-5 w-5 shrink-0" />{t("Configuration sent, device is connecting…")}</p>
        <p className="text-sm">{t("Reconnect your phone to its original Wi-Fi network in system settings, then return here to check the device.")}</p>
        <Button disabled={busy} onClick={reconnect} className="rounded-full">{t(adapter ? "Reconnect and verify" : "I reconnected — verify device")}</Button>
      </>}
      {step === 4 && <>
        <p role="status" className={`flex items-center gap-2 text-sm font-semibold ${confirmed ? "text-good" : "text-primary"}`}>{confirmed ? <Check className="h-5 w-5" /> : <Wifi className="h-5 w-5" />}{t(confirmed ? "Device is online — setup complete!" : "Waiting for the device to appear online in Firebase…")}</p>
        <p className="text-xs text-muted-foreground">{t("Only Firebase confirmation marks the device as connected. Checks run every 5 seconds for up to a minute.")}</p>
        {error && <Button onClick={() => { setError(""); setVerification(v => v + 1); }}>{t("Retry verification")}</Button>}
        {confirmed && <Button onClick={() => changeOpen(false)} className="rounded-full">{t("Done")}</Button>}
      </>}
      {busy && <p role="status" className="flex items-center gap-2 text-sm"><Loader2 className="h-4 w-4 animate-spin" />{t(message || "Working…")}</p>}
      {!busy && message && <p role="status" className="text-sm text-muted-foreground">{t(message)}</p>}
      {error && <p role="alert" className="rounded-2xl border border-bad/40 p-3 text-sm text-bad">{t(error)}</p>}
      {step === 1 && <Button variant="ghost" onClick={() => setStep(0)}>{t("Back")}</Button>}
    </DialogContent>
  </Dialog>;
}
