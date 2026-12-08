# InkLens Workbench

Open **InkLens Workbench** from the Agent’s App Center. Create a project, then select **Import data**: an Excel or CSV table, a PDF or Word document, or text pasted straight in. A full-width title row above the header is read as the table’s name, and the usual columns are recognised as title, author, year, keywords and the rest. Every column can be checked before the import, with the option to take a single worksheet.

**Text analysis** segments Chinese text and reports term frequency, TF-IDF, co-occurrence and topics; stop words and synonyms are yours to edit. **Coding** applies a codebook you build to each record, with two-coder coding and an inter-coder reliability figure. **Survey** reports descriptive statistics, reliability, t-tests, ANOVA, chi-square and regression, and **Qualitative** provides three-level coding with memos. **Studio** draws the chart from the fields you choose — bars, lines, pie, scatter, stacked percentages, bubble, heatmap, radar and relation networks — with type size, axes and palettes you can adjust; the shipped palettes include journal styles and a colour-blind-safe one, and any chart can be saved as a template. **Report** assembles three-line tables, charts and text into a Word, HTML or slide-ready export.

The statistics and the drawing happen in the page, so interview, questionnaire and coding data never leave the machine. The workbench keeps the project document — datasets, codebooks, chart settings — in this Agent, and leaves the latest 24 snapshots in the Agent’s data directory so a deletion can still be undone.

**My intent** hands one sentence plus the table’s column names to the current project’s Agent, which answers with a plan: which column to use, how to group, how to aggregate. Numbers are always computed by the page, never written by the model, and the session it starts denies tool calls.

No model is needed for importing, analysing, drawing or exporting; only **My intent** uses the Agent’s configured chat model. Nothing is spawned, no file outside the Agent’s data directory is read, and the workbench makes no network request of its own.
