# PaperDraw

[中文](README.zh.md)

Draw a research figure from measurements, a method description or a manuscript excerpt. This plugin adapts [PaperDraw](https://github.com/xzx34/PaperDraw) by [Zixiang Xu (@xzx34)](https://github.com/xzx34) for PenguinHarness under Apache-2.0. See [NOTICE](NOTICE) for the source revision and adaptation credits.

Install the plugin on an Agent. Open **PaperDraw** in the App Center for an interactive figure, or invoke the **paperdraw** Skill in a conversation to work with manuscript files. Both use the same workflow. Compare independent designs, choose one, then revise it and check it against the paper.

## Workbench

- **Plot data locally.** Choose Line or Bar. Paste a CSV header and rows, or import a CSV. Put the x values first, followed by one to six named series. Use a line for ordered observations and bars for categories. For a method diagram, choose Flow and write one stage per line, with an optional description after a vertical bar. The initial data are examples.
- **Compare layouts.** The thumbnails are alternative renderings of the same data. Select one or use Compare to view them together. Adjust axis titles, type and color. Preview the figure at a column width of 85 or 178 mm in CSS units. Check the actual size again in the compiled paper.
- **Draw with Agent.** Paste an excerpt and describe the claim to illustrate, or import a UTF-8 TXT, Markdown or TeX file up to 30,000 characters. Submit one, two or four independent drafts. Each uses a separate restricted session with the project's default model. The authors of the drafts do not see each other's work. Select a draft to edit its SVG. Use **Edit labels** to change text in a new version without touching the code.
- **Refine and proofread.** Import a [static SVG](skills/paperdraw/references/workbench.md), or select a figure. Add the original measurements or passage for an imported drawing. Refine sends the chosen artwork and your remarks. Compare revisions with the original. Proofread requests separate checks of the evidence and typography from the SVG source. Inspect the rendered output yourself for issues the model missed.
- **Keep the source.** Export editable SVG, PNG sized for 600 pixels per inch at the selected width, or a PaperDraw JSON file to reopen via Import. The JSON includes the selected figure's data or source and its context. Other versions live only in this tab.

Local editing, comparison and export need no model. Submitting a drawing, revision or review sends the materials described in the dialog to the configured model and creates sessions on the server. Check permissions before sharing an unpublished manuscript. No provider keys go in the workbench.

## Skill

Ask the Agent to use PaperDraw with the relevant source files, for example “Draw two alternatives for Figure 1 from the method section. Keep the symbols in the equations. Wait for my choice before changing the paper.” Supply measurements for quantitative plots. The [Skill](skills/paperdraw/SKILL.md) covers planning, source checks, independent candidates, author review and production. Its [publication guide](skills/paperdraw/references/publication.md) covers vector PDF, embedded fonts and LaTeX placement with the tools available in your project.
