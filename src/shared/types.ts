export type PageKind = "issue" | "pull";

export type NoteStatus = "unread" | "reading" | "follow-up" | "done";

export interface PageContext {
  owner: string;
  repo: string;
  kind: PageKind;
  number: number;
  url: string;
  storageKey: string;
}

export interface NoteRecord {
  id: string;
  body: string;
  tags: string[];
  createdAt: string;
  updatedAt: string;
}

export interface PageNotes {
  context: PageContext;
  status: NoteStatus;
  notes: NoteRecord[];
  updatedAt: string;
}

export interface PageSummary {
  storageKey: string;
  title: string;
  url: string;
  status: NoteStatus;
  noteCount: number;
  tags: string[];
  updatedAt: string;
}

export interface ExportPayload {
  version: 1;
  exportedAt: string;
  pages: PageNotes[];
}

export type ExtensionRequest =
  | { type: "get-page"; context: PageContext }
  | { type: "save-page"; page: PageNotes }
  | { type: "list-pages" }
  | { type: "export-notes" }
  | { type: "import-notes"; payload: ExportPayload };

export type ExtensionResponse =
  | { ok: true; page: PageNotes }
  | { ok: true; pages: PageSummary[] }
  | { ok: true; payload: ExportPayload }
  | { ok: true }
  | { ok: false; error: string };
