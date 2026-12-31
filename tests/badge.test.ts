import { describe, expect, it } from "vitest";
import { iconPathFor } from "../src/core/badge.ts";

describe("toolbar icon by list", () => {
  it("keeps the default cookie for unlisted sites", () => {
    expect(iconPathFor(null)["16"]).toBe("icons/icon16.png");
    expect(iconPathFor(null)["128"]).toBe("icons/icon128.png");
  });

  it("uses the green cookie for whitelisted sites", () => {
    expect(iconPathFor("white")["32"]).toBe("icons/icon-white-32.png");
  });

  it("uses the yellow cookie for greylisted sites", () => {
    expect(iconPathFor("grey")["48"]).toBe("icons/icon-grey-48.png");
  });
});
