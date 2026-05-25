import { describe, expect, it } from "vitest";

import { createEmptyPage, NotesRepository, type StorageArea } from "../src/shared/storage";

class MemoryStorage implements StorageArea {
  private data = new Map<string, unknown>();

  get(keys?: string | string[] | null, callback?: (items: Record<string, unknown>) => void): void {
    if (!keys) {
      callback?.(Object.fromEntries(this.data));
      return;
    }
    const requested = Array.isArray(keys) ? keys : [keys];
    callback?.(Object.fromEntries(requested.map((key) => [key, this.data.get(key)])));
  }

  set(items: Record<string, unknown>, callback?: () => void): void {
    for (const [key, value] of Object.entries(items)) {
      this.data.set(key, value);
    }
    callback?.();
  }
}

const context = {
  owner: "owner",
  repo: "repo",
  kind: "issue" as const,
  number: 99,
  url: "https://github.com/owner/repo/issues/99",
  storageKey: "owner/repo#99"
};

describe("notes repository", () => {
  it("returns an empty page for new contexts", async () => {
    const repository = new NotesRepository(new MemoryStorage());

    const page = await repository.getPage(context);

    expect(page.status).toBe("unread");
    expect(page.notes).toEqual([]);
  });

  it("saves pages and returns recent summaries", async () => {
    const repository = new NotesRepository(new MemoryStorage());
    const page = createEmptyPage(context);

    await repository.savePage({
      ...page,
      status: "follow-up",
      notes: [
        {
          id: "1",
          body: "Check parser edge cases",
          tags: ["parser", "review"],
          createdAt: page.updatedAt,
          updatedAt: page.updatedAt
        }
      ]
    });

    const summaries = await repository.listPages();

    expect(summaries).toHaveLength(1);
    expect(summaries[0]).toMatchObject({
      title: "owner/repo Issue 99",
      noteCount: 1,
      tags: ["parser", "review"]
    });
  });
});
