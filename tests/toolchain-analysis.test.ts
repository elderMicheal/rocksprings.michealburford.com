import { describe, expect, it } from "vitest";
import { loadRockSpringsWriting } from "../toolchain/analysis/local-source.mjs";
describe("Rock Springs local analysis source", () => {
  it("rejects implicit inputs", async () => {
    await expect(loadRockSpringsWriting("")).rejects.toThrow("explicit local");
  });
});
