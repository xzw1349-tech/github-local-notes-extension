# GitHub Local Notes Extension - Design

## Goal

Build a small, useful browser extension for developers who read GitHub issues and pull requests deeply. The extension should feel like a personal workflow helper rather than a growth or automation product.

## Scope

- Detect GitHub issue and pull request pages.
- Inject a compact local notes panel.
- Store notes, tags, and page status in browser local storage.
- Provide popup and options pages for recent pages plus import/export.
- Include tests for URL parsing, message validation, and storage behavior.

## Architecture

- `content`: page detection and injected UI.
- `background`: message router and storage access.
- `popup`: recent annotated pages.
- `options`: export/import note data.
- `shared`: URL parsing, typed messages, and storage repository.

## Non-Goals

- No account system.
- No remote sync.
- No GitHub API token.
- No scraping, automation, or opportunity detection.

## Verification

- `npm test`
- `npm run typecheck`
- `npm run build`
