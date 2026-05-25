import { sendRequest } from "../shared/messaging";

const output = document.querySelector<HTMLPreElement>("#output");
const exportButton = document.querySelector<HTMLButtonElement>("#export");
const importInput = document.querySelector<HTMLInputElement>("#import");

exportButton?.addEventListener("click", async () => {
  const response = await sendRequest({ type: "export-notes" });
  if (!response.ok || !("payload" in response)) {
    write("Export failed.");
    return;
  }
  write(JSON.stringify(response.payload, null, 2));
});

importInput?.addEventListener("change", async () => {
  const file = importInput.files?.[0];
  if (!file) {
    return;
  }

  try {
    const payload = JSON.parse(await file.text()) as unknown;
    const response = await sendRequest({ type: "import-notes", payload: payload as never });
    write(response.ok ? "Import complete." : response.error);
  } catch (error) {
    write(error instanceof Error ? error.message : "Import failed.");
  }
});

function write(value: string): void {
  if (output) {
    output.textContent = value;
  }
}
