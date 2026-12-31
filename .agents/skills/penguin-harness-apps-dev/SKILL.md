---
name: penguin-harness-apps-dev
description: Use when working in the penguin-harness-apps repository — adding an app or a Skill-only plugin under plugins/, changing an existing one, trying it in a PenguinHarness that holds no real data, or getting a pull request here through CI. Covers setup, the files a package needs, which files are generated, versions, checks, packing and what reaches users when.
---

# Developing PenguinHarness apps

Each folder under `plugins/` is one npm package, `@penguinharness/<slug>`: usually an app (a
*workbench*, a page with a small server handler beside the chat), sometimes only Skills or hooks.
How a workbench is designed and what its host offers is not repeated here. It is in PenguinHarness's
[`penguin-plugin` Skill](https://github.com/Prism-Shadow/penguin-harness/blob/main/plugins/agent-development/skills/penguin-plugin/SKILL.md);
read its *Design a plugin* and *Data and storage* before writing one.

## Set up

Node 24 or newer and npm.

```sh
npm ci
npm run build:desks   # copies shared sources into some workbenches; the checks below need them
npm test
npm run typecheck
npm run format:check
```

All of it passes on an untouched clone, in under a minute after the download. None of it calls a
model.

To build a package and try it, you also need the `penguin` command: `penguin --version`. If it is
missing, ask before installing it (`npm install -g @prismshadow/penguin-cli`).

## What a package holds

Read one of about the size of yours first: `plugins/worlds-anthems` has almost no handler,
`plugins/fridge-keeper` keeps a small state, `plugins/inklens` declares itself in `src/index.ts`.

| File | Rule |
| --- | --- |
| `package.json` | name `@penguinharness/<slug>`, exact `version`, `author` you, `repository.directory`, and `files` naming everything that ships, `ifaces.json` included |
| `src/index.ts`, `tsconfig.json` | what the package declares: its card, workbenches, Skills. Copy the shape of `inklens`; new packages set `preinstall: false` |
| `ifaces.json` | generated from `src/index.ts` with `penguin plugin build plugins/<slug>`, and committed. Older packages have no `src/`; there it is edited by hand |
| `workbenches/<id>/`, usually the slug | `package.json` (tabs, App Center entry), `index.ts` (the handler), `ui/` |
| `icon.svg` | a mark drawn only in `currentColor`. A full-colour icon is optional and is drawn in `scripts/app-art.mjs`, then written by `node scripts/build-icons.mjs`; do not add one by hand |
| `README.md`, `README.zh.md`, `LICENSE` | what it does, what it stores and what it sends to a model. Material by others keeps its license and credit |
| `test/*.test.ts` or `.mjs` | what a user could lose or get wrong, through the handler; Vitest finds it |

`package.json` `description` and each description on the card stay within 300 characters, a Chinese
character counting 2.5. Packages are not committed: CI refuses a new `.tgz` or `.zip`.

Some files are copies. Change the source, then run its build:

| Copies | Source |
| --- | --- |
| `desk-kit.*` in the five desk apps, `paperdraw`'s `ui/vendor/`, `design-styles`' `styles/` | `scripts/workbench-desk/`, `npm run build:desks` |
| the games of `harbor-pulse`, `aurora-drift`, `pelican-post` | [arcade/README.md](../../../arcade/README.md) |
| `plugins/bazhu-*` | [bazhu/README.md](../../../bazhu/README.md) |

## Versions

A published version never changes its bytes. As soon as you change anything a package ships, raise
its `version` in `package.json`. Raise the part that changed as well, both dated `YYYY.MM.DD.N`: the
workbench's `penguin.version` in its own `package.json`, or the Skill's `version` in its `SKILL.md`.
Installed copies learn from these that there is something newer.

## Try it on a throwaway server

This leaves the PenguinHarness you use, and its data, alone. Give each command that needs the root
the same one, and never export it:

```sh
root="$(mktemp -d)"
PENGUIN_HOME="$root" PENGUIN_SEED_ADMIN_PASSWORD=penguin-apps-check penguin server --port 7399 &
penguin plugin build plugins/<slug>
PENGUIN_HOME="$root" penguin plugin link plugins/<slug>
PENGUIN_HOME="$root" penguin agent plugin add <slug> --agent-id default_agent
```

Open `http://localhost:7399/app/default_project/default_agent/<slug>` and sign in as `admin` with
that password. After an edit run the last line again; after an edit of `src/index.ts`, `build` too.

Without a browser, ask the server whether the workbench loaded. `"error":null` and your tab in
`tabs` mean it compiled and runs; its handler answers under `<slug>/api/`:

```sh
at=http://localhost:7399; jar="$(mktemp)"
curl --noproxy '*' -s -c "$jar" -H "origin: $at" -H 'content-type: application/json' \
  -d '{"userId":"admin","password":"penguin-apps-check"}' "$at/api/auth/login"
curl --noproxy '*' -s -b "$jar" \
  "$at/api/projects/default_project/agents/default_agent/workbenches?id=<slug>"
```

An app whose Agent has to answer needs a model configured on that server. Ask the person for it, and
never copy a key out of their real data.

Stop the server when you are done (`kill %1` in the shell that started it).

## Before a pull request

1. `npx prettier --write plugins/<slug>`, then the checks from *Set up*.
2. `npm run pack:plugins -- --out <new folder> <slug>` packs it and prints its SHA-512. That `.tgz`
   is what a person can install to try your app: `penguin plugin install <file>`.
3. If the package is already published: `npm run release:check -- --registry`. It packs everything
   twice and compares with npm, in one to two minutes, and fails when you changed bytes without a new
   version. CI runs it on every pull request.
4. A new app gets a row in the table of both READMEs. Every change gets a
   `### @penguinharness/<slug> <version>` section under `## Unreleased` in `CHANGELOG.md`, which
   becomes its release notes.
5. Look at the page in light and dark and at a narrow width, and put pictures in the pull request.

One app per pull request, against `main`, title and text in English, with a `## Verification`
section that lists what you ran. Without write access, open it from a fork. Reviewers try the app:
they check above all that it keeps what the user saved and sends a model only what the page says.

## What happens after the merge

Nothing reaches users yet. A maintainer releases the package under a tag
([README, *Releasing*](../../../README.md#releasing)) and then lists it in
[penguin-harness-plugins](https://github.com/Prism-Shadow/penguin-harness-plugins), whose
`penguin-plugin-index` Skill covers that step. After that it is in every plugin market.
