import { NotesRepository } from "../shared/storage";
import { parseExtensionRequest } from "../shared/validation";
import type { ExtensionResponse } from "../shared/types";

const repository = new NotesRepository(chrome.storage.local);

chrome.runtime.onMessage.addListener((rawRequest, _sender, sendResponse) => {
  handleRequest(rawRequest)
    .then(sendResponse)
    .catch((error: unknown) => {
      const message = error instanceof Error ? error.message : "Unknown extension error";
      sendResponse({ ok: false, error: message } satisfies ExtensionResponse);
    });
  return true;
});

async function handleRequest(rawRequest: unknown): Promise<ExtensionResponse> {
  const request = parseExtensionRequest(rawRequest);

  if (request.type === "get-page") {
    return { ok: true, page: await repository.getPage(request.context) };
  }
  if (request.type === "save-page") {
    return { ok: true, page: await repository.savePage(request.page) };
  }
  if (request.type === "list-pages") {
    return { ok: true, pages: await repository.listPages() };
  }
  if (request.type === "export-notes") {
    return { ok: true, payload: await repository.exportAll() };
  }
  if (request.type === "import-notes") {
    await repository.importAll(request.payload);
    return { ok: true };
  }

  return { ok: false, error: "Unhandled request" };
}
