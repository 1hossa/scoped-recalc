import { describe, expect, it } from "vitest";
import { shouldApplyResponse } from "./generation";

describe("shouldApplyResponse", () => {
  it("drops a response that is older than the latest request", () => {
    expect(shouldApplyResponse(2, 2)).toBe(true);
    expect(shouldApplyResponse(1, 2)).toBe(false);
  });
});
