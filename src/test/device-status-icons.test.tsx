import { QueryClient } from "@tanstack/react-query";
import { createMemoryHistory, createRouter, RouterContextProvider } from "@tanstack/react-router";
import { act, cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { AppShell } from "@/components/AppShell";
import { setBluetoothStatus, setOnlineStatus } from "@/lib/device-status";
import { routeTree } from "@/routeTree.gen";

function renderShell() {
  const router = createRouter({
    routeTree,
    history: createMemoryHistory({ initialEntries: ["/"] }),
    context: { queryClient: new QueryClient() },
  });

  return render(
    <RouterContextProvider router={router}>
      <AppShell title="Test">content</AppShell>
    </RouterContextProvider>,
  );
}

const bluetoothIcon = () => screen.getByRole("img", { name: /^Bluetooth/ });
const wifiIcon = () => screen.getByRole("img", { name: /^Wi-Fi/ });

describe("Header connection icons", () => {
  beforeEach(() => {
    setBluetoothStatus(false);
    setOnlineStatus(true);
  });
  afterEach(cleanup);

  it("shows the Bluetooth mark red while no device is linked", () => {
    renderShell();

    expect(bluetoothIcon()).toHaveClass("text-bad");
    expect(bluetoothIcon()).not.toHaveClass("text-good");
  });

  it("shows the Bluetooth mark green and names the device once linked", () => {
    renderShell();
    act(() => setBluetoothStatus(true, "Ogrodek"));

    expect(bluetoothIcon()).toHaveClass("text-good");
    expect(bluetoothIcon()).toHaveAccessibleName("Bluetooth: connected to Ogrodek");
  });

  it("shows the Wi-Fi mark red while the phone has no connection", () => {
    renderShell();

    act(() => setOnlineStatus(false));
    expect(wifiIcon()).toHaveClass("text-bad");

    act(() => setOnlineStatus(true));
    expect(wifiIcon()).toHaveClass("text-good");
  });
});
