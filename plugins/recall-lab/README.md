# Recall Lab

A course workspace in a tab beside your Agent: turn lecture decks, PDFs and notes into a review map, practise against it, and retest what you miss.

## What it does

- Keeps one workspace per course: name, exam date with a countdown, open-book or closed-book, a daily minute budget and a self-rating.
- Imports PDF, PPTX, DOCX, TXT, Markdown and pasted text, and labels each file as exam scope, courseware, notes, exercises, past exams or other. Every page or slide becomes a unit you can read in the reader panel; a page the parser cannot read is marked, and you can type its text in yourself.
- Builds a review map for the course from its materials: chapters and points, where the exam scope and the courseware disagree, the misconceptions worth drilling, and the scope nothing covers. An edit to the materials marks the map stale until you rebuild it.
- Runs a course tutor beside the map. It answers with the course in context and can propose actions — a study task, a flashcard — which you apply from the reply.
- Collects today's tasks across every course, ordered by the nearest exam and measured against the daily budget.
- Generates practice from the materials in four modes — quick diagnostic, chapter practice, a timed mock, and open recall — over the pages you pick, then grades each answer with an explanation, a misconception note and the source passage.
- Keeps wrong answers as retest items, generates a retest from them, and records the attempts.
- Reviews flashcards with a Leitner schedule: a card answered well moves a box up, one answered badly comes back sooner.

The interface is in Chinese. The course content is whatever you import.

## Get started

1. Install **Recall Lab** from the plugin marketplace's GitHub channel, then add it to the Agent where you want to use it.
2. Open the **Recall Lab** tab beside the chat, or its tile in the App Center.
3. Create a course, set its exam date, then upload the materials for it.
4. Build the review map, and start from **Today** — or jump to **Practice** and pick a chapter.

## What it needs

- `python3` on the path. It reads PPTX and DOCX with the standard library and needs no package for text. PDF text goes through the bundled `parse_pdf.swift`, which needs macOS `swift`; elsewhere a PDF import reports that it could not be read and keeps the file.
- Optional: slide images. With LibreOffice (`soffice`) and a Python that has `pypdfium2`, each slide is also rendered as an image and shown above its text. Name them with `RECALL_LAB_SOFFICE` and `RECALL_LAB_PYTHON`, or leave the defaults to find `soffice` on the path and use the same Python. `RECALL_LAB_FONTCONFIG` points LibreOffice at a font configuration. Without them the slides still import, with their text only.
- The map, the tutor and practice generation open Sessions of this Agent on the Project's default model, with tools denied: the model reads the prompt and answers it, nothing else. They need a model that can follow a JSON answer format.

## Your data

- Everything stays in the workbench's own folder on the server: `recall-lab.json` holds the courses, practice rounds and retests, `materials/` holds the files you uploaded, and `rendered_slides/` holds the slide images made from them. Removing the workbench removes all three.
- The page loads no remote script, style or font, and sends nothing to another host. Its only requests go to this app's own server: the page, its API, and the slide images it renders.
- Uploaded files are parsed on the machine that runs the Agent. The text of the pages a request covers, and only that text, goes into the Session that generates the map, the answer or the practice.

## Make it yours

The workbench is source in the Agent's own files (`workbenches/recall-lab/`), so the Agent can change it when you ask. The handler is `index.ts`, the page is `ui/`, and the document parser is `parse_document.py`. For example:

- "Make the daily budget follow a slider instead of a number field."
- "Add a tag for lab reports and show its materials together."

A plugin update replaces the source, including any change the Agent made to it.

## Licence and credits

Apache-2.0. An original workbench; `parse_document.py` and `parse_pdf.swift` ship with it.
