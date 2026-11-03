import { describe, expect, it } from "vitest";
import { getCrystals, rewardLesson } from "@/lib/crystals";

describe("Lesson crystal reward", () => {
  it("gives 7 crystals for finishing a lesson, only once", () => {
    localStorage.clear();
    const before = getCrystals();
    expect(rewardLesson("what-plants-need")).toBe(true);
    expect(getCrystals()).toBe(before + 7);
    expect(rewardLesson("what-plants-need")).toBe(false);
    expect(getCrystals()).toBe(before + 7);
  });
});
