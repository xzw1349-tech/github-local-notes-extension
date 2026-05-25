import type { ExtensionRequest, ExtensionResponse } from "./types";

export function sendRequest(request: ExtensionRequest): Promise<ExtensionResponse> {
  return chrome.runtime.sendMessage(request) as Promise<ExtensionResponse>;
}
