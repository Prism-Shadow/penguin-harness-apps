# Sharing material with the figure assistant

PaperDraw lets an author discuss a paper, request a draft, choose a version and refine it by giving feedback. A browser conversation and an Agent working on manuscript files have separate contexts. Hand over the actual source material or the selected figure. A file path alone does not share its contents.

## Work on several figures in parallel

While a method diagram is rendering, choose **New chat** in the **Chats** sidebar and send the data for an experiment plot. On desktop, the list stays visible to the left of the conversation. On narrow screens, use the button at the top left to open it.

Check each chat’s status in the list. When a reply arrives in the other chat, look for the unread indicator and select that chat to review the result. Switching leaves pending requests running. Each reply, including any error, belongs to the chat that sent the request.

Keep revisions in the original chat so they use its evidence and selected figure. For a separate design, attach the relevant material in the new chat. If the tab can save its history, refreshing reconnects to accepted requests in all chats without resubmitting them.

## Choose evidence for the request

- **A method diagram.** Include the passage that defines the inputs, transformations and outputs. Preserve the paper's terms and indicate which steps share parameters or run in parallel. A short excerpt is often enough.
- **An experiment.** Include CSV or TSV measurements with column names, units and the meaning of any uncertainty estimates. Explain the comparison that matters. Preserve missing values. If a complex plot needs the original analysis code, render it with that code and prepare an SVG copy.
- **A manuscript.** Supply the relevant text as a passage, TXT, Markdown, TeX or a PDF with selectable text. The workbench extracts PDF text locally. Check formulas and table columns after extraction. Send the source data separately when text alone would lose their structure.
- **An existing drawing.** Keep the original and supply a clean static SVG. The workbench can also import an earlier PaperDraw JSON export. For photographs, complex formulas or unsupported effects, keep a full-fidelity master and use the original authoring tool for those parts.

The workbench submits material when the author sends a message. Each turn uses a separate restricted session with the project's default model, recent messages, supplied material and the selected drawing when present. Include the evidence needed to verify a claim. If the author asks for multiple designs, explain what each emphasizes and let them choose. For a revision, use the chosen drawing and the author's own remarks.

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

Compare the imported result with the original at equal width. Check arrow endpoints, text position, font substitution and all visible marks. The conversation stays in the current browser tab. Download the selected drafts before closing the tab. Keep the exported SVG for future edits and use PNG for quick visual review. For print, check the final file at its intended size using [the publication guide](publication.md).
