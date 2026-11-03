import { describe, expect, it } from "vitest";

import { backTargetFor } from "@/hooks/use-back-to-home";

describe("Back button targets", () => {
  it("returns to the home screen from a main tab", () => {
    expect(backTargetFor("/lessons")).toBe("/");
    expect(backTargetFor("/calendar")).toBe("/");
    expect(backTargetFor("/ai")).toBe("/");
  });

  it("returns to Profile from the screens that live on it", () => {
    expect(backTargetFor("/achievements")).toBe("/profile");
    expect(backTargetFor("/achievements/")).toBe("/profile");
  });

  it("returns to the Lessons list from inside a lesson", () => {
    expect(backTargetFor("/lesson/what-plants-need")).toBe("/lessons");
  });

  it("stays on the home screen once there", () => {
    expect(backTargetFor("/")).toBe("/");
  });
});
