# GitHub Hub

Browse, filter, inspect and act on GitHub Issues and Pull Requests in a PenguinHarness workbench beside your Agent.

## Setup

1. Install [GitHub CLI (`gh`)](https://cli.github.com/) on the machine running the PenguinHarness server and sign in with `gh auth login`.
2. Install this plugin and add it to an Agent from the **Plugins** page, then open **GitHub Hub** from the App Center or the Agent's **GitHub** session tab.

## Features

- **Unified Issue & PR inbox**: filter by kind (`all`, `issue`, `pr`), involvement scope (`involves`, `author`, `assignee`, `review-requested`), state (`open`, `closed`, `all`), repository (`owner/repo`), and search query.
- **Rich detail inspection**: view Markdown bodies, labels, assignees, reviewers, review decisions, CI check rollups, commits, changed files, and timeline comments.
- **Direct actions**: post comments, close or reopen Issues and Pull Requests (with optional closing reason and comment), and create new Issues.
- **Two-tier caching & saved preferences**: stores filter preferences in the workbench's `state.json` via `host.setState()` and caches list/detail responses in memory and under the workbench's `cacheDir` (`host.dataPaths().cacheDir`) with automatic LRU pruning.

## License

Apache-2.0
