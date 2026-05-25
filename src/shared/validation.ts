import type { ExportPayload, ExtensionRequest, NoteStatus, PageContext, PageNotes } from "./types";

const NOTE_STATUSES = new Set<NoteStatus>(["unread", "reading", "follow-up", "done"]);

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isPageContext(value: unknown): value is PageContext {
  return (
    isObject(value) &&
    typeof value.owner === "string" &&
    typeof value.repo === "string" &&
    (value.kind === "issue" || value.kind === "pull") &&
    typeof value.number === "number" &&
    Number.isSafeInteger(value.number) &&
    typeof value.url === "string" &&
    typeof value.storageKey === "string"
  );
}

function isPageNotes(value: unknown): value is PageNotes {
  return (
    isObject(value) &&
    isPageContext(value.context) &&
    typeof value.updatedAt === "string" &&
    typeof value.status === "string" &&
    NOTE_STATUSES.has(value.status as NoteStatus) &&
    Array.isArray(value.notes) &&
    value.notes.every(
      (note) =>
        isObject(note) &&
        typeof note.id === "string" &&
        typeof note.body === "string" &&
        Array.isArray(note.tags) &&
        note.tags.every((tag) => typeof tag === "string") &&
        typeof note.createdAt === "string" &&
        typeof note.updatedAt === "string"
    )
  );
}

function isExportPayload(value: unknown): value is ExportPayload {
  return (
    isObject(value) &&
    value.version === 1 &&
    typeof value.exportedAt === "string" &&
    Array.isArray(value.pages) &&
    value.pages.every(isPageNotes)
  );
}

export function parseExtensionRequest(value: unknown): ExtensionRequest {
  if (!isObject(value) || typeof value.type !== "string") {
    throw new Error("Invalid extension request");
  }

  if (value.type === "get-page" && isPageContext(value.context)) {
    return { type: "get-page", context: value.context };
  }
  if (value.type === "save-page" && isPageNotes(value.page)) {
    return { type: "save-page", page: value.page };
  }
  if (value.type === "list-pages") {
    return { type: "list-pages" };
  }
  if (value.type === "export-notes") {
    return { type: "export-notes" };
  }
  if (value.type === "import-notes" && isExportPayload(value.payload)) {
    return { type: "import-notes", payload: value.payload };
  }

  throw new Error(`Unsupported or malformed request: ${value.type}`);
}
