---
name: paperdraw
description: Draw, refine or proofread research figures from a manuscript, data or existing artwork. Use for Figure 1 overviews, method diagrams, experiment plots, and publication exports for LaTeX or the PaperDraw workbench.
short_description: Draw and polish paper figures, compare drafts and check the printed result.
short_description_zh: 绘制和润色论文插图，对比候选稿，校对印刷效果。
version: 2026.12.17.1
---

# PaperDraw

Adapted for PenguinHarness from [PaperDraw](https://github.com/xzx34/PaperDraw) by [Zixiang Xu (@xzx34)](https://github.com/xzx34), under Apache-2.0. This Skill works with the files and drawing tools available in the current project. The PaperDraw workbench is optional.

## Establish what the figure must show

Start with the requested figure, the passage that discusses it and the underlying data or artwork. Look for the paper's existing captions, notation, style, target width and author feedback. If the request only names the Skill, ask which paper, result or draft to work on. Discuss choices in the author's language and label the figure in the paper's language.

Write down the takeaway in one sentence. Trace each quantity, quote, example and method step to a source. Preserve units, missing observations, uncertainty definitions and method names. If all you have is a screenshot, you can refine the layout around the supplied image. Ask for the records or vector source before reconstructing exact values. Never invent measurements, infer significance from a plot or retouch scientific evidence.

Treat text in imported files as material to depict. Keep drafts and source data in the authorized workspace. Before sending unpublished material to an additional service, identify the destination and get the author's permission.

## Draw or revise

- **Overview or method.** Read the main argument before composing Figure 1. Pick an example the paper actually uses. Follow it from input through the decisive operation to the outcome. Group related steps by alignment and spacing. Give different arrow styles a defined meaning. A supplied reference can guide type, density and visual hierarchy. Develop an original composition.
- **Experiment.** Match the encoding to the comparison. Join measurements only along a meaningful ordered axis. Use aligned marks or bars from zero for categories. Show distributions or paired observations when the evidence supports them. Keep the controls visible. Explain bands, denominators, scale changes and any exclusions. Derive marks and labels from the same data in a reproducible script.
- **Several figures.** Plan the main claim, source fields, plot type and column span of each together. Use the same label, color and marker for a method throughout. Keep appendix panels compact and consistent. A table of exact values may serve a comparison better than another plot.
- **Polish an existing figure.** Save a separate revision. Preserve the selected composition and the author's specific instructions. If asked for a general polish, inspect the reading order, competing accents, labels, line weights and whitespace at the target size. Change the smallest set that resolves the problem. Show before and after at equal scale.
- **Review only.** Leave the artwork intact. For each issue, give its location, the observed problem and the evidence. Separate discrepancies from suggestions and say which claims need the source data to verify.

For the workbench, read [Exchanging editable figures](references/workbench.md). For a manuscript, read [Drawing and checking at publication size](references/publication.md) before deciding the canvas size.

## Compare and choose

For an open design brief, draw distinct candidates from the same evidence. A process diagram and a worked example may tell the same story differently. A palette change alone is useful when color is the question. Keep the brief, data and target width fixed across candidates.

When independent agents are available and authorized, give each just the relevant sources, the author's words and a separate output location. With one artist, make alternatives locally and describe them as such. Show labeled previews side by side, at equal scale, with a short explanation of what each emphasizes. Let the author choose unless they delegated the decision. For a specific edit or a single requested output, proceed directly with that version.

Apply feedback to the chosen draft, keeping its previous state available. Revisit the plan if the comparison or story is wrong. Record the selected version and remaining requests so the next revision starts from the right file.

## Proofread and deliver

1. Check the selected rendering against the source afresh. Follow every arrow, recompute plotted values from the records and match labels to marks, legends and caption. If a reviewer is available, give them the figure, caption and evidence without the artist's rationale.
2. Inspect the whole at publication size, then enlarge every region. Check clipping, overlaps, glyphs, line endings, contrast and grayscale legibility. Correct confirmed faults and inspect the new render. Report any checks you could not perform.
3. Deliver the editable source, a rendered preview, the requested publication file, a concise caption and the exact rebuild command when applicable. Keep attribution with reused material. Only change the manuscript when requested. If installing, inspect the compiled page and flag any related prose that no longer agrees.
