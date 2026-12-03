import { describe, expect, it } from "vitest";
import { recordFormSchema } from "./schema";

describe("recordFormSchema", () => {
  it("accepts a complete record", () => {
    const parsed = recordFormSchema.parse({
      name: "Mina Keller",
      team: "Platform",
      status: "active",
      region: "EU",
      score: 42,
    });

    expect(parsed.score).toBe(42);
  });

  it("rejects a short name and a score above 100", () => {
    const result = recordFormSchema.safeParse({
      name: "M",
      team: "Platform",
      status: "active",
      region: "EU",
      score: 140,
    });

    expect(result.success).toBe(false);
  });
});
