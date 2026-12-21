# 2027 Planner UI source

This is the React + Vite source of the planner page shipped under `../ui/`.
The shipped `../ui/assets/index-*.js` and `index-*.css` are the minified build of `src/`.

## Build

```sh
cd ui-src
npm install
npm run build
```

`npm run build` runs Vite, copies the output into `../ui/` and removes stale hashed assets.
The subset fonts are already shipped in `../ui/assets/noto-serif-sc-*.woff2`; the build script
copies them into `src/assets/fonts/` for the build only, so they are not duplicated in source.

## What the page talks to

- `localStorage` keeps the whole book on this device. Inside a workbench each Project and Agent has
  its own keys (`planner2027:<project>:<agent>.db`, `.settings`, `.lastSync`, `.pending`); outside a
  workbench the unscoped `planner2027.*` keys are used, and an older unscoped cache moves once.
- `../api/main/state` (GET/POST) and `../api/main/reset` (POST) sync through the workbench
  handler of the host PenguinHarness, when the page is opened as a workbench tab.
- `../api/main/ai/*` lets the assistant panel run on the host Agent.

There is no login, no QR scan, no background service, no network listener and no firewall
change: the UI makes no request to any origin other than the workbench handler.

## Licence

Apache-2.0 (see `../../../LICENSE` in the package, or the repository `LICENSE`).
Bundled Noto Serif SC subsets are under the SIL Open Font License 1.1; see the package
`THIRD-PARTY-NOTICES.txt`.
