# Exchanging editable figures

Use the PaperDraw workbench for interactive comparisons. An Agent working on manuscript files can prepare inputs for the author to open there. Use the actual files or text the author provides. A browser tab or a filename in a prompt does not give another session access to the files.

## Choose the input

- **Measured results.** Supply a CSV header with an x-axis name and one to six distinct series names, including units where appropriate. Supply one complete numeric value per series in each row. Line plots take 2–200 rows. Numeric x values determine spacing. Use a line only for a meaningful sequence. Grouped bars take 1–24 rows and treat the first field as a category. Keep the source CSV intact. For missing values, irregular uncertainty intervals or more complex encodings, draw a faithful plot separately and bring in the SVG.
- **Sequential methods.** Write 2–8 steps, one per line, as `Stage | description`. Keep each stage short and each description specific to the operation. For branching, feedback or parallel paths, use SVG so the arrows tell the truth.
- **An existing drawing.** Save the original separately. Provide a clean SVG copy for the workbench. If the source includes photographs, complex formulas or unsupported effects, keep a full-fidelity master and use the original authoring tool for those parts.
- **An Agent request inside the workbench.** Include the relevant passage or data in the brief, together with the claim, required labels and author feedback. An independent session receives only the supplied context. For a revision, identify the selected drawing and say what to preserve. For a review, include the evidence needed to check the draft.

## Prepare a static SVG

Use a self-contained `.svg` file up to 120,000 characters. Set positive numeric `width` and `height` (optionally in px) and a matching `viewBox` with each dimension from 1 through 10,000. Keep the aspect ratio consistent. A white canvas makes the intended print colors visible on either theme.

Use `svg`, `g`, `rect`, `circle`, `ellipse`, `line`, `polyline`, `polygon`, `path`, `text`, `tspan`, `title` and `desc`. For arrowheads use a path or a local `marker` in `defs` with `marker-end="url(#arrow)"`. Set geometry, fill, stroke and type directly on the elements. Keep labels as live text. XML-escape author-supplied content. Omit CSS, scripts, event handlers, `href`, embedded files and external resources.

This example illustrates the file format for a single transition. Replace its labels and geometry with the actual method.

```svg
<svg xmlns="http://www.w3.org/2000/svg" width="960" height="180" viewBox="0 0 960 180">
  <title>Encoding a sequence</title>
  <rect width="960" height="180" fill="#ffffff"/>
  <rect x="10" y="18" width="316" height="144" rx="8" fill="#eff3f6" stroke="#708090" stroke-width="2"/>
  <rect x="634" y="18" width="316" height="144" rx="8" fill="#e0f2ee" stroke="#29756b" stroke-width="2"/>
  <path d="M326 100 H609" fill="none" stroke="#314858" stroke-width="4"/>
  <path d="M609 88 L632 100 L609 112 Z" fill="#314858"/>
  <g font-family="sans-serif" text-anchor="middle" fill="#183244">
    <text x="168" y="103" font-size="38">Sequence</text>
    <text x="480" y="78" font-size="33">Encode</text>
    <text x="792" y="103" font-size="38">Embedding</text>
  </g>
</svg>
```

Compare the imported result with the original at equal width. Check arrow endpoints, text position, font substitution and all visible marks. Keep the exported SVG for future edits and use PNG for quick visual review. For print, check the final file at its intended size using [the publication guide](publication.md).
