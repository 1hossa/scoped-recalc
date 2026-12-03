import { describe, expect, it } from "vitest";
import { INITIAL_QUERY } from "./types";
import { hrefWithQuery, nextSort, parseQuery, serialize } from "./url-query";

describe("parseQuery", () => {
  it("falls back when the address has no query", () => {
    expect(parseQuery(new URLSearchParams())).toEqual(INITIAL_QUERY);
  });

  it("reads filters and ignores unknown values", () => {
    const params = new URLSearchParams("q=mina&status=paused&region=nope&sort=score&dir=desc");
    expect(parseQuery(params)).toEqual({
      text: "mina",
      status: "paused",
      region: "all",
      sortKey: "score",
      sortDirection: "desc",
    });
  });

  it("reads the same fields from a plain record", () => {
    expect(parseQuery({ q: "ada", status: ["active"] }).status).toBe("active");
    expect(parseQuery({ q: "ada", status: ["active"] }).text).toBe("ada");
  });
});

describe("serialize", () => {
  it("omits default values and round-trips the rest", () => {
    expect(serialize(INITIAL_QUERY)).toBe("");
    const query = {
      ...INITIAL_QUERY,
      text: "mina",
      status: "active" as const,
      sortKey: "score" as const,
      sortDirection: "desc" as const,
    };
    expect(parseQuery(new URLSearchParams(serialize(query)))).toEqual(query);
  });

  it("keeps a descending name sort", () => {
    const query = { ...INITIAL_QUERY, sortDirection: "desc" as const };
    expect(serialize(query)).toContain("dir=desc");
  });
});

describe("hrefWithQuery", () => {
  it("adds a focus id without dropping the filter", () => {
    const href = hrefWithQuery("/records", { ...INITIAL_QUERY, text: "lea" }, "rec-00003");
    expect(href).toContain("/records?");
    expect(href).toContain("q=lea");
    expect(href).toContain("focus=rec-00003");
  });
});

describe("nextSort", () => {
  it("toggles direction when the same column is chosen again", () => {
    expect(nextSort({ ...INITIAL_QUERY, sortKey: "name", sortDirection: "asc" }, "name")).toEqual({
      sortKey: "name",
      sortDirection: "desc",
    });
  });

  it("starts a new column at ascending", () => {
    expect(nextSort(INITIAL_QUERY, "score")).toEqual({
      sortKey: "score",
      sortDirection: "asc",
    });
  });
});
