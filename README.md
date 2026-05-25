# GitHub Local Notes

A privacy-first browser extension for keeping local notes on GitHub issues and pull requests.

The extension is intentionally small: it adds a notes panel to GitHub issue and pull request pages, stores everything in `chrome.storage.local`, and never sends note data to a server.

## Features

- Notes, tags, and reading status for GitHub issues and pull requests.
- Page-aware storage keyed by `owner/repo#issue` or `owner/repo!pull`.
- Popup summary of recent annotated GitHub pages.
- Options page for local JSON export/import.
- Manifest V3 architecture with typed message validation.
- Unit tests for URL parsing, message validation, and local storage behavior.

## Development

```powershell
npm install
npm test
npm run typecheck
npm run build
```

The built extension is written to `dist/`. In Chrome or Edge, open the extensions page, enable Developer Mode, and load `dist/` as an unpacked extension.

## Why this exists

GitHub is where a lot of technical reading happens: issue triage, pull request review, design discussions, and bug reports. This extension keeps small private notes beside that work without requiring another SaaS account.

## Privacy

- No external API calls.
- No analytics.
- No remote sync.
- Data stays in browser local extension storage unless exported by the user.

## License

MIT
