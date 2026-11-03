import { useEffect, useSyncExternalStore } from "react";

/**
 * App-wide device connection state, kept outside React so a Bluetooth link
 * survives moving between screens.
 */
export type DeviceStatus = {
  /** True while the phone holds a Bluetooth connection to the plant device. */
  bluetooth: boolean;
  /** Name the device reported when it paired, if any. */
  deviceName: string | null;
  /** True while the phone has a network connection. */
  online: boolean;
};

let status: DeviceStatus = { bluetooth: false, deviceName: null, online: true };
const listeners = new Set<() => void>();

// Held here rather than in component state so navigating away doesn't drop the link.
let bleDevice: unknown = null;
let bleCharacteristic: unknown = null;

function emit() {
  for (const l of [...listeners]) l();
}

export function setBluetoothStatus(connected: boolean, deviceName?: string | null) {
  status = {
    ...status,
    bluetooth: connected,
    deviceName: connected ? (deviceName ?? status.deviceName) : null,
  };
  emit();
}

export function setBleLink(device: unknown, characteristic: unknown) {
  bleDevice = device;
  bleCharacteristic = characteristic;
}

export function getBleLink() {
  return { device: bleDevice, characteristic: bleCharacteristic };
}

export function clearBleLink() {
  bleDevice = null;
  bleCharacteristic = null;
}

export function setOnlineStatus(online: boolean) {
  if (status.online === online) return;
  status = { ...status, online };
  emit();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}

function snapshot() {
  return status;
}

export function useDeviceStatus() {
  return useSyncExternalStore(subscribe, snapshot, snapshot);
}

/** Live network connection of the phone, watched for the whole time it is used. */
export function useOnlineStatus() {
  const { online } = useDeviceStatus();

  useEffect(() => {
    setOnlineStatus(navigator.onLine);
    const update = () => setOnlineStatus(navigator.onLine);
    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    return () => {
      window.removeEventListener("online", update);
      window.removeEventListener("offline", update);
    };
  }, []);

  return online;
}
