import { QueryClient } from "@tanstack/react-query";
import { createMemoryHistory, createRouter, RouterContextProvider } from "@tanstack/react-router";
import { act, cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { AppShell } from "@/components/AppShell";
import { setOnlineStatus } from "@/lib/device-status";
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

const wifiIcon = () => screen.getByRole("img", { name: /^Wi-Fi/ });

describe("Header connection icons", () => {
  beforeEach(() => {
    setOnlineStatus(true);
  });
  afterEach(cleanup);

  it("does not offer Bluetooth pairing", () => {
    renderShell();
    expect(screen.queryByRole("img", { name: /^Bluetooth/ })).not.toBeInTheDocument();
  });

  it("shows the Wi-Fi mark red while the phone has no connection", () => {
    renderShell();

    act(() => setOnlineStatus(false));
    expect(wifiIcon()).toHaveClass("text-bad");

    act(() => setOnlineStatus(true));
    expect(wifiIcon()).toHaveClass("text-good");
  });
});
