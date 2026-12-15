# Q&A Desk

[中文](README.zh.md)

Install the app on an Agent with a configured model and open **Q&A Desk**. Choose a suggested question or write your own, then submit it. Follow up in the same conversation, filter by status, search inside replies, pin a thread or save the transcript as plain text. The transcript contains the visible questions, answers, dates and source URLs. It excludes session identifiers and unfinished streaming text.

Each thread uses its own PenguinHarness session with `deny-all` approvals. Older hosts that do not confirm the mode cannot submit questions. The app selects matching notes adapted from the linked revision of the official documentation. The model cannot call tools or fetch live pages in this mode. It may be unable to verify a question outside those notes. Check the links before relying on an answer. Questions are sent to the configured model. Avoid pasting secrets.

This optional workbench adapts [PenguinHarness Support](https://github.com/Prism-Shadow/penguin-harness/tree/78311ef72db2a5905256e9fa4c97485bcae50faf/plugins/penguin-support) under Apache 2.0. It adds a bilingual reading view, source lists, pins and text export. It uses its own workbench ID and history. Installing it leaves existing Support conversations in Support.
