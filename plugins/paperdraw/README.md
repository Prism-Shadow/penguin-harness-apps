# PaperDraw

[中文](README.zh.md)

Tell the assistant what the reader should learn from a figure. It can discuss the paper with you, draft the illustration, revise the version you choose and check it against the evidence.

This plugin adapts [PaperDraw](https://github.com/xzx34/PaperDraw) by [Zixiang Xu (@xzx34)](https://github.com/xzx34) for PenguinHarness under Apache-2.0. See [NOTICE](NOTICE) for the source revision and credits.

## Workbench

Install the plugin on an Agent, configure a default model for the project and open **PaperDraw** in the App Center. Describe the figure or choose one of the three examples to fill in the message box. Edit the prompt as needed. The assistant calls the model only when you send a message.

Each request names the PaperDraw Skill and includes its full instructions. Expand the Skill label above a reply to see which version was sent. The workbench streams the assistant’s explanation and shows progress as the drawing takes shape. It displays each figure after validation.

To draw another figure in parallel, choose **New chat** in the **Chats** sidebar on the left. The list shows each chat’s status and flags unread replies. Select a chat to switch to it. On narrow screens, open the list with the button at the top left.

Each chat handles one request at a time and keeps its own materials and drafts. If the tab can save its history, refreshing reconnects to all accepted requests.

Paste a passage or attach a PDF with selectable text, TXT, Markdown, TeX, CSV, TSV or a [static SVG](skills/paperdraw/references/workbench.md). You can also import a JSON file exported by PaperDraw. For a plot, include the original measurements. The workbench extracts PDF text locally. For a scan, run OCR first or paste the relevant passage.

A conversation might start with your methods section and continue like this.

> Draw an overview of the method. Show where the two branches share weights. Give me two different ways to explain that.
>
> Keep the second draft. Move the shared encoder above both branches and keep the symbols from Equation 2.
>
> Check the arrows against the methods section and suggest a caption. Leave the drawing alone for now.

Select a draft to continue revising it or revisit a previous version. The conversation stays in this browser tab. **Download the drafts you want to keep before closing the tab.** Choose editable SVG or high-resolution PNG. Check the rendered figure and its claims before submission.

Each turn runs in a separate restricted session. The project's default model receives your message, relevant materials, recent conversation and selected figure, when available. Only share material you have permission to send.

## Skill

Ask the Agent to use the **paperdraw** [Skill](skills/paperdraw/SKILL.md) when working with manuscript files. It can read the surrounding sections, use the project's plotting tools and check the output at publication size. For example, ask it to recreate a plot from the original data, verify the units and prepare a vector PDF for a LaTeX column. The [publication guide](skills/paperdraw/references/publication.md) covers font embedding, placement and checks on the compiled page.
