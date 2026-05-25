import type { PageContext, PageKind } from "./types";

const GITHUB_PAGE_PATTERN = /^\/([^/]+)\/([^/]+)\/(issues|pull)\/(\d+)(?:\/.*)?$/;

export function makeStorageKey(owner: string, repo: string, kind: PageKind, number: number): string {
  const marker = kind === "pull" ? "!" : "#";
  return `${owner}/${repo}${marker}${number}`;
}

export function extractPageContext(input: string): PageContext | null {
  const url = new URL(input);
  if (url.hostname !== "github.com") {
    return null;
  }

  const match = url.pathname.match(GITHUB_PAGE_PATTERN);
  if (!match) {
    return null;
  }

  const [, owner, repo, rawKind, rawNumber] = match;
  if (!owner || !repo || !rawKind || !rawNumber) {
    return null;
  }

  const kind = rawKind === "pull" ? "pull" : "issue";
  const number = Number.parseInt(rawNumber, 10);
  if (!Number.isSafeInteger(number) || number <= 0) {
    return null;
  }

  return {
    owner,
    repo,
    kind,
    number,
    url: `https://github.com/${owner}/${repo}/${rawKind}/${number}`,
    storageKey: makeStorageKey(owner, repo, kind, number)
  };
}

export function pageTitle(context: PageContext): string {
  const marker = context.kind === "pull" ? "PR" : "Issue";
  return `${context.owner}/${context.repo} ${marker} ${context.number}`;
}
