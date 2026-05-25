import { pageTitle } from "./github";
import type { ExportPayload, PageContext, PageNotes, PageSummary } from "./types";

const PREFIX = "github-local-notes:v1:";

export interface StorageArea {
  get(keys?: string | string[] | null, callback?: (items: Record<string, unknown>) => void): void;
  set(items: Record<string, unknown>, callback?: () => void): void;
}

function storageName(storageKey: string): string {
  return `${PREFIX}${storageKey}`;
}

function getStorage(area: StorageArea, keys?: string | string[] | null): Promise<Record<string, unknown>> {
  return new Promise((resolve) => area.get(keys ?? null, (items) => resolve(items)));
}

function setStorage(area: StorageArea, items: Record<string, unknown>): Promise<void> {
  return new Promise((resolve) => area.set(items, () => resolve()));
}

export function createEmptyPage(context: PageContext): PageNotes {
  const now = new Date().toISOString();
  return {
    context,
    status: "unread",
    notes: [],
    updatedAt: now
  };
}

export class NotesRepository {
  constructor(private readonly area: StorageArea) {}

  async getPage(context: PageContext): Promise<PageNotes> {
    const key = storageName(context.storageKey);
    const items = await getStorage(this.area, key);
    const stored = items[key];
    return isPageNotes(stored) ? stored : createEmptyPage(context);
  }

  async savePage(page: PageNotes): Promise<PageNotes> {
    const normalized = {
      ...page,
      notes: page.notes.filter((note) => note.body.trim().length > 0),
      updatedAt: new Date().toISOString()
    };
    await setStorage(this.area, { [storageName(page.context.storageKey)]: normalized });
    return normalized;
  }

  async listPages(): Promise<PageSummary[]> {
    const items = await getStorage(this.area, null);
    return Object.entries(items)
      .filter(isStoredPageEntry)
      .map(([, page]) => summarizePage(page))
      .sort((left, right) => right.updatedAt.localeCompare(left.updatedAt));
  }

  async exportAll(): Promise<ExportPayload> {
    const items = await getStorage(this.area, null);
    const pages = Object.entries(items)
      .filter(isStoredPageEntry)
      .map(([, value]) => value)
      .sort((left, right) => left.context.storageKey.localeCompare(right.context.storageKey));

    return {
      version: 1,
      exportedAt: new Date().toISOString(),
      pages
    };
  }

  async importAll(payload: ExportPayload): Promise<void> {
    const entries = Object.fromEntries(
      payload.pages.map((page) => [storageName(page.context.storageKey), page])
    );
    await setStorage(this.area, entries);
  }
}

function summarizePage(page: PageNotes): PageSummary {
  return {
    storageKey: page.context.storageKey,
    title: pageTitle(page.context),
    url: page.context.url,
    status: page.status,
    noteCount: page.notes.length,
    tags: [...new Set(page.notes.flatMap((note) => note.tags))].sort(),
    updatedAt: page.updatedAt
  };
}

function isPageNotes(value: unknown): value is PageNotes {
  return (
    typeof value === "object" &&
    value !== null &&
    "context" in value &&
    "notes" in value &&
    "status" in value &&
    "updatedAt" in value
  );
}

function isStoredPageEntry(entry: [string, unknown]): entry is [string, PageNotes] {
  return entry[0].startsWith(PREFIX) && isPageNotes(entry[1]);
}
