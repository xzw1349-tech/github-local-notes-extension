import { describe, expect, it } from "vitest";

import { extractPageContext, makeStorageKey } from "../src/shared/github";

describe("GitHub page parsing", () => {
  it("extracts issue context", () => {
    const context = extractPageContext("https://github.com/owner/repo/issues/42#comment");

    expect(context).toMatchObject({
      owner: "owner",
      repo: "repo",
      kind: "issue",
      number: 42,
      storageKey: "owner/repo#42"
    });
  });

  it("extracts pull request context", () => {
    const context = extractPageContext("https://github.com/owner/repo/pull/7/files");

    expect(context).toMatchObject({
      kind: "pull",
      storageKey: "owner/repo!7"
    });
  });

  it("rejects non-GitHub pages", () => {
    expect(extractPageContext("https://example.com/owner/repo/issues/42")).toBeNull();
  });

  it("creates stable storage keys", () => {
    expect(makeStorageKey("x", "y", "issue", 1)).toBe("x/y#1");
    expect(makeStorageKey("x", "y", "pull", 1)).toBe("x/y!1");
  });
});
