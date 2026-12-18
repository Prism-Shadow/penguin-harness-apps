# 2027 Planner

A whole year in one paper-feeling digital planner. Day, week, month and year pages, habits,
goals, expenses, reading and film shelves, meeting notes and travel lists live in the same
book, styled like a printed notebook: a colour band across each page head, ruled tables,
lunar dates and solar terms, a mini month calendar, and handwriting with a pen, highlighter
and six ink colours.

## What it does

- **Day page** — a large date with the lunar date, solar term and festival, weather, mood,
  water and luck rows, four energy bars, the day's top three, a two-column to-do / done list,
  a brain dump, meals, small joys and a line of encouragement.
- **Week, month and year** — a week spread, a full month calendar with holidays and work-day
  marks, twelve mini calendars on the year page with festival and solar-term tables, and an
  annual goals page of three things, three keywords and twelve monthly wishes.
- **Habits and review** — a habit-by-day dot grid, a monthly review, a year-end review and a
  statistics page.
- **Expenses, notes, shelves and travel** — income and expense with a budget bar and running
  totals, work notes and meeting minutes, a reading and a film shelf with ratings and quotes,
  and a travel list.
- **Handwriting and stickers** — vector strokes that stay sharp when the page scales, undone
  one stroke at a time, plus sticky notes.
- **The assistant panel** — say “breakfast 5” or “buy milk tomorrow” and the book really
  records it, using the Agent that already runs in your PenguinHarness, so there is no API
  key to configure.
- **Twelve low-saturation themes**, paper-white and ink-dark, three font sizes, printable
  pages, and JSON export and import.
- **Three form factors** — a paper spread with side rails on a desktop, a narrower rail on a
  tablet, and a single column with a bottom tab bar on a phone.

## Get started

1. Install **2027 Planner** (`@penguinharness/plan2027`) from the plugin marketplace.
2. Add its workbench to an Agent from the plugin library.
3. Open the **2027 Planner** tab beside the chat, or click **2027 Planner** in the App Center.

Everything works from the first launch: the book is stored in the browser's local storage on
that device, and when the page runs as a workbench tab it also syncs records through the
workbench's own state in PenguinHarness (no account or separate service needed). Open the
same workbench tab again on this machine and it is the same book.

## What this package runs on your machine

- The page is served by PenguinHarness; it makes no request to any other origin. Rendering,
  handwriting, stickers, export and printing all happen in the browser.
- The package starts **no child process**, opens **no network port**, and changes **no
  firewall rule**. It only answers the workbench's own same-origin routes for state sync and
  the assistant panel.
- The assistant panel asks the harness for a Session and one turn in it. It sends the words
  you typed and a short description of the page you are looking at, nothing else.

## Your data

The book lives in the browser's local storage and, when the page is
opened as a workbench tab, as records in the workbench's own state. Each Project and Agent has its
own local copy and sync bookkeeping inside a workbench, so separate Agents do not share notes; an
older unscoped cache from the previous version moves once to the first workbench opened after the
update. There is no telemetry and
no analytics. Settings › Data exports the whole book as JSON and imports it back.

## Source

The page under `workbenches/plan2027/ui/assets/` is the minified Vite build of the source
shipped beside it in `workbenches/plan2027/ui-src/` (React + TypeScript, Apache-2.0). Build:

```sh
cd workbenches/plan2027/ui-src
npm install
npm run build   # runs Vite and copies the output into ../ui
```

`ui-src/README.md` describes what the page calls.

## Licence

Apache-2.0, see [LICENSE](LICENSE). The bundled Noto Serif SC subsets are under the SIL Open
Font License 1.1; see [THIRD-PARTY-NOTICES.txt](THIRD-PARTY-NOTICES.txt).
