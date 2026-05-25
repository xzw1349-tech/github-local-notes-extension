import { extractPageContext } from "../shared/github";
import { sendRequest } from "../shared/messaging";
import type { NoteRecord, NoteStatus, PageContext, PageNotes } from "../shared/types";

const ROOT_ID = "github-local-notes-root";

const context = extractPageContext(window.location.href);
if (context && !document.getElementById(ROOT_ID)) {
  void mount(context);
}

async function mount(context: PageContext): Promise<void> {
  const response = await sendRequest({ type: "get-page", context });
  if (!response.ok || !("page" in response)) {
    return;
  }

  let page = response.page;
  const root = document.createElement("aside");
  root.id = ROOT_ID;
  root.innerHTML = renderShell(page);
  document.body.append(root);

  const form = root.querySelector<HTMLFormElement>("[data-note-form]");
  const textarea = root.querySelector<HTMLTextAreaElement>("[data-note-body]");
  const tagsInput = root.querySelector<HTMLInputElement>("[data-note-tags]");
  const statusSelect = root.querySelector<HTMLSelectElement>("[data-status]");
  const list = root.querySelector<HTMLElement>("[data-note-list]");
  const collapseButton = root.querySelector<HTMLButtonElement>("[data-collapse]");

  if (!form || !textarea || !tagsInput || !statusSelect || !list || !collapseButton) {
    return;
  }

  statusSelect.value = page.status;
  renderNotes(list, page.notes);

  collapseButton.addEventListener("click", () => {
    root.classList.toggle("is-collapsed");
  });

  statusSelect.addEventListener("change", async () => {
    page = await savePage({ ...page, status: statusSelect.value as NoteStatus });
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const body = textarea.value.trim();
    if (!body) {
      return;
    }

    const now = new Date().toISOString();
    const note: NoteRecord = {
      id: crypto.randomUUID(),
      body,
      tags: normalizeTags(tagsInput.value),
      createdAt: now,
      updatedAt: now
    };
    page = await savePage({ ...page, notes: [note, ...page.notes] });
    textarea.value = "";
    tagsInput.value = "";
    renderNotes(list, page.notes);
  });
}

async function savePage(page: PageNotes): Promise<PageNotes> {
  const response = await sendRequest({ type: "save-page", page });
  if (response.ok && "page" in response) {
    return response.page;
  }
  return page;
}

function renderShell(page: PageNotes): string {
  return `
    <div class="gln-card">
      <div class="gln-header">
        <div>
          <strong>Local notes</strong>
          <span>${escapeHtml(page.context.storageKey)}</span>
        </div>
        <button type="button" data-collapse aria-label="Collapse local notes">-</button>
      </div>
      <label class="gln-label">
        Status
        <select data-status>
          <option value="unread">Unread</option>
          <option value="reading">Reading</option>
          <option value="follow-up">Follow-up</option>
          <option value="done">Done</option>
        </select>
      </label>
      <form data-note-form class="gln-form">
        <textarea data-note-body rows="4" placeholder="Private note for this issue or PR"></textarea>
        <input data-note-tags placeholder="tags: bug, review, docs" />
        <button type="submit">Add note</button>
      </form>
      <div data-note-list class="gln-list"></div>
    </div>
  `;
}

function renderNotes(container: HTMLElement, notes: NoteRecord[]): void {
  if (notes.length === 0) {
    container.innerHTML = `<p class="gln-empty">No notes yet.</p>`;
    return;
  }

  container.innerHTML = notes
    .map(
      (note) => `
        <article class="gln-note">
          <p>${escapeHtml(note.body)}</p>
          <div>${note.tags.map((tag) => `<span>${escapeHtml(tag)}</span>`).join("")}</div>
          <time>${new Date(note.updatedAt).toLocaleString()}</time>
        </article>
      `
    )
    .join("");
}

function normalizeTags(value: string): string[] {
  return [
    ...new Set(
      value
        .split(",")
        .map((tag) => tag.trim().toLowerCase())
        .filter(Boolean)
    )
  ];
}

function escapeHtml(value: string): string {
  return value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
}
