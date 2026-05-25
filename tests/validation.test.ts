import { describe, expect, it } from "vitest";

import { parseExtensionRequest } from "../src/shared/validation";

const context = {
  owner: "owner",
  repo: "repo",
  kind: "issue" as const,
  number: 1,
  url: "https://github.com/owner/repo/issues/1",
  storageKey: "owner/repo#1"
};

describe("message validation", () => {
  it("accepts a valid get-page request", () => {
    expect(parseExtensionRequest({ type: "get-page", context })).toEqual({ type: "get-page", context });
  });

  it("rejects malformed requests", () => {
    expect(() => parseExtensionRequest({ type: "get-page", context: { owner: "x" } })).toThrow(/malformed/);
  });
});
