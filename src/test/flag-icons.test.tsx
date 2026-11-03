import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { FlagIcon } from "@/components/FlagIcon";

describe("Language flag pictograms", () => {
  afterEach(cleanup);

  it("names each flag so the pictogram matches its language row", () => {
    render(
      <div>
        <FlagIcon lang="en" />
        <FlagIcon lang="ru" />
        <FlagIcon lang="be" />
      </div>,
    );

    expect(screen.getByRole("img", { name: "Flag of the United Kingdom" })).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "Flag of Russia" })).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "Flag of Belarus" })).toBeInTheDocument();
  });
});
