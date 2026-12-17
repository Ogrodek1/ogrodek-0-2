import { useEffect, useSyncExternalStore } from "react";

/** App-wide network status. Device online confirmation stays in Firebase. */
export type DeviceStatus = { online: boolean };
let status: DeviceStatus = { online: true };
const listeners = new Set<() => void>();

function emit() {
  for (const l of [...listeners]) l();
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
