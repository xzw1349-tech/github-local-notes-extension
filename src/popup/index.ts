import { sendRequest } from "../shared/messaging";
import type { PageSummary } from "../shared/types";

const root = document.querySelector<HTMLElement>("#pages");
if (root) {
  void render(root);
}

async function render(root: HTMLElement): Promise<void> {
  const response = await sendRequest({ type: "list-pages" });
  if (!response.ok || !("pages" in response)) {
    root.innerHTML = `<p class="empty">Unable to load notes.</p>`;
    return;
  }

  root.innerHTML = response.pages.length ? response.pages.map(renderPage).join("") : `<p class="empty">No local notes yet.</p>`;
}

function renderPage(page: PageSummary): string {
  const tags = page.tags.slice(0, 4).map((tag) => `<span class="tag">${escapeHtml(tag)}</span>`).join("");
  return `
    <a class="page" href="${escapeHtml(page.url)}" target="_blank">
      <strong>${escapeHtml(page.title)}</strong>
      <span class="meta">
        <span>${page.status}</span>
        <span>${page.noteCount} notes</span>
        ${tags}
      </span>
    </a>
  `;
}

function escapeHtml(value: string): string {
  return value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
}
