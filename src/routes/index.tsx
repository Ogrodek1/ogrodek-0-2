import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Bar, BarChart, Cell, ResponsiveContainer, XAxis, YAxis, LabelList } from "recharts";
import { Check, Droplet, Sun, Thermometer, Cloud, GlassWater, Link2, Wifi, WifiOff, Leaf, Bluetooth } from "lucide-react";
import { toast } from "sonner";
import { AppShell } from "@/components/AppShell";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { SENSORS, levelStatus, usePlantData, firebaseConfigured } from "@/lib/plant-data";
import { useT, translate } from "@/lib/i18n";
import { useOnlineStatus, setBluetoothStatus, setBleLink, getBleLink, clearBleLink } from "@/lib/device-status";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Statistics — Sprout" },
      { name: "description", content: "Live soil moisture, temperature, humidity, light and water levels of your plant." },
      { property: "og:title", content: "Statistics — Sprout" },
      { property: "og:description", content: "Live plant sensor statistics." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Stats,
});

const icons = { soilMoisture: Droplet, temperature: Thermometer, humidity: Cloud, light: Sun, waterLevel: GlassWater };
const colorVar = { good: "var(--good)", warn: "var(--warn)", bad: "var(--bad)" };

// Common ESP32 BLE UART-style UUIDs; match these in the device firmware.
const SERVICE_UUID = "6e400001-b5a3-f393-e0a9-e50e24dcca9e";
const WRITE_UUID = "6e400002-b5a3-f393-e0a9-e50e24dcca9e";

function Stats() {
  const { sensors, connected, setConnected, modes, mode, setModeId } = usePlantData();
  const online = useOnlineStatus();
  const t = useT();
  const data = SENSORS.map((s) => {
    const v = sensors[s.key];
    return { ...s, label: t(s.label), value: v, pct: Math.min(100, (v / s.max) * 100), status: levelStatus(v, mode.ranges[s.key]) };
  });

  return (
    <AppShell title="Statistics">
      {!online && (
        <div role="alert" className="sticky top-16 z-10 mb-3 flex items-center gap-2 rounded-2xl border border-bad/40 bg-card px-3 py-2 text-sm font-bold text-bad shadow-soft">
          <WifiOff className="h-4 w-4 shrink-0" />{t("No Wi-Fi connection")}
        </div>
      )}
      <div className="mb-4 flex items-center justify-between rounded-3xl bg-card p-4 shadow-soft">
        {connected ? (
          <p className="flex items-center gap-2 font-bold text-primary">
            <span className="grid h-7 w-7 place-items-center rounded-full bg-good text-primary-foreground"><Check className="h-4 w-4" /></span>
            {t("Device linked")}
          </p>
        ) : (
          <p className="text-sm text-muted-foreground">{t("No device linked yet")}</p>
        )}
        <LinkDialog onLinked={() => setConnected(true)} />
      </div>

      <section className={`relative rounded-3xl bg-card p-4 shadow-soft`}>
        {!online && (
          <p className="absolute inset-0 z-10 grid place-items-center text-center text-lg font-bold text-bad">{t("No Wi-Fi connection")}</p>
        )}
        <div className={`transition-all ${online ? "" : "pointer-events-none select-none opacity-50 blur-sm"}`}>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 24, right: 0, left: 0, bottom: 0 }}>
              <XAxis dataKey="label" tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: "var(--muted-foreground)" }} />
              <YAxis hide domain={[0, 100]} />
              <Bar dataKey="pct" radius={[12, 12, 12, 12]}>
                {data.map((d) => <Cell key={d.key} fill={colorVar[d.status]} />)}
                <LabelList dataKey="value" position="top" formatter={(v: number) => v} style={{ fontSize: 12, fontWeight: 700, fill: "var(--foreground)" }} />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="mt-3 grid grid-cols-5 gap-1 text-center">
          {data.map((d) => {
            const I = icons[d.key];
            const r = mode.ranges[d.key];
            return (
              <div key={d.key} className="flex flex-col items-center text-[10px] text-muted-foreground">
                <I className="mb-1 h-5 w-5 text-primary" />
                {r.min}–{r.max}{d.unit}
              </div>
            );
          })}
        </div>
        <div className="mt-4 flex justify-center gap-4 text-xs text-muted-foreground">
          <span className="flex items-center gap-1"><i className="h-2.5 w-2.5 rounded-full bg-good" />{t("Optimal")}</span>
          <span className="flex items-center gap-1"><i className="h-2.5 w-2.5 rounded-full bg-warn" />{t("Slightly off")}</span>
          <span className="flex items-center gap-1"><i className="h-2.5 w-2.5 rounded-full bg-bad" />{t("Needs care")}</span>
        </div>
        </div>
      </section>

      <section className="mt-5">
        <h2 className="mb-2 font-bold text-primary">{t("Plant mode")}</h2>
        <div className="flex flex-col gap-2">
          {modes.map((m) => (
            <button
              key={m.id}
              onClick={() => setModeId(m.id)}
              className={`flex items-center gap-3 rounded-2xl border p-3 text-left transition-colors ${m.id === mode.id ? "border-primary bg-secondary" : "border-border bg-card"}`}
            >
              <Leaf className="h-5 w-5 text-primary" />
              <span className="flex-1 font-semibold">{t(m.name)}</span>
              <span className="flex items-center gap-1 text-xs text-muted-foreground"><Sun className="h-3 w-3" />{m.ranges.light.min}%+ <Droplet className="ml-1 h-3 w-3" />{m.ranges.soilMoisture.min}%+</span>
              {m.id === mode.id && <Check className="h-4 w-4 text-primary" />}
            </button>
          ))}
        </div>
        {!firebaseConfigured && <p className="mt-4 text-center text-xs text-muted-foreground">{t("Showing sample data until the database is connected.")}</p>}
      </section>
    </AppShell>
  );
}

function LinkDialog({ onLinked }: { onLinked: () => void }) {
  const [open, setOpen] = useState(false);
  const [ssid, setSsid] = useState("");
  const [pass, setPass] = useState("");
  const [busy, setBusy] = useState(false);
  const [device, setDevice] = useState<any>(null);
  const [ch, setCh] = useState<any>(null);
  const t = useT();

  const connect = async () => {
    const bt = (navigator as Navigator & { bluetooth?: any }).bluetooth;
    if (!bt) { toast.error(t("Bluetooth isn't supported in this browser. Try Chrome on Android or desktop.")); return; }
    setBusy(true);
    try {
      const dev = await bt.requestDevice({ acceptAllDevices: true, optionalServices: [SERVICE_UUID] });
      const server = await dev.gatt.connect();
      const c = await (await server.getPrimaryService(SERVICE_UUID)).getCharacteristic(WRITE_UUID);
      dev.addEventListener("gattserverdisconnected", () => {
        setDevice(null); setCh(null); clearBleLink(); setBluetoothStatus(false);
      });
      setDevice(dev);
      setCh(c);
      setBleLink(dev, c);
      setBluetoothStatus(true, dev.name ?? null);
      toast.success(`${translate("Connected to")} ${dev.name ?? translate("device")}`);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : t("Couldn't connect"));
    } finally {
      setBusy(false);
    }
  };

  const send = async () => {
    const characteristic = ch ?? getBleLink().characteristic;
    if (!characteristic) return;
    setBusy(true);
    try {
      await (characteristic as any).writeValue(new TextEncoder().encode(JSON.stringify({ ssid, password: pass })));
      toast.success(t("Wi-Fi details sent to your device"));
      onLinked();
      setPass("");
      setOpen(false);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : t("Couldn't send"));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm" className="rounded-full"><Link2 className="h-4 w-4" />{t("Link")}</Button>
      </DialogTrigger>
      <DialogContent className="rounded-3xl">
        <DialogHeader><DialogTitle>{t("Link your device")}</DialogTitle></DialogHeader>
        <div className="flex items-center justify-between rounded-2xl border border-border p-3">
          <span className="flex items-center gap-2 text-sm">
            <Bluetooth className="h-4 w-4 text-primary" />
            {device ? <b>{device.name ?? t("Device")} {t("connected")}</b> : t("Step 1: connect via Bluetooth")}
          </span>
          {!device && <Button size="sm" variant="secondary" disabled={busy} onClick={connect} className="rounded-full">{busy ? "…" : t("Connect")}</Button>}
        </div>
        <p className="text-sm text-muted-foreground">{t("Step 2: enter your Wi-Fi name and password.")}</p>
        <Input placeholder={t("Wi-Fi network name")} value={ssid} onChange={(e) => setSsid(e.target.value)} disabled={!device} />
        <Input placeholder={t("Wi-Fi password")} type="password" value={pass} onChange={(e) => setPass(e.target.value)} disabled={!device} />
        <Button disabled={!device || !ssid || busy} onClick={send} className="rounded-full"><Wifi className="h-4 w-4" />{busy ? t("Sending…") : t("Send to device")}</Button>
      </DialogContent>
    </Dialog>
  );
}
