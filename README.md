# BriefReady

**Turn a vague client request into a brief you can defend.**

A client sends a paragraph. It sounds clear until you try to estimate it. BriefReady turns that paragraph into a working brief that separates what was actually said from what still has to be decided.

- **Live demo:** https://manish27-tech.github.io/briefready/
- **Source:** https://github.com/Manish27-tech/briefready
- **Round 2 PDF:** https://github.com/Manish27-tech/briefready/blob/main/docs/BriefReady_VibeCoders_Round2.pdf
- **Submission notes:** `SUBMISSION.md`

No login, no API key, no backend. Open the link, paste a request, and use the product.

## The problem

A real request often hides its decisions inside friendly language:

> "We need a clean, modern website for our skincare brand. It should feel premium but not expensive. Maybe a shop later. We have product photos but no copy. Can you do it in four to six weeks?"

A freelancer or studio has to answer questions the client never addressed: How many pages? What is the one business outcome? Who writes the copy? Is the shop in scope? What does "done" mean? What is the budget? What platform?

Most tools make this worse by writing a confident-sounding summary. BriefReady does the opposite. It keeps a visible line between:

- **Confirmed** — the request contains an exact quote that supports the line.
- **Unclear** — the request mentions it, but the wording is too loose to act on.
- **Missing** — the request never mentions it.

## What the product does

1. **Paste a request** or load one of three built-in examples.
2. **Get an editable brief** across project, goal, audience, pages, deliverables, features, content, timeline, budget, definition of done, roles and constraints.
3. **See the source** for every line. Confirmed lines show a verbatim quote from the original request; missing lines say plainly that there is no quote.
4. **Resolve gaps without faking evidence.** When a client answers a question, add the answer and the item becomes **human confirmed** — never "confirmed from the request".
5. **Work the deliverables checklist** and track what is still unresolved.
6. **Copy the brief, copy the client questions, or download a Markdown file.**
7. **Edit any line in place.** Edits are marked, but they do not silently change the evidence status.

The draft persists in `localStorage`, so a refresh does not lose the work.

## Screenshots

![BriefReady input screen](docs/01-input-desktop.png)

![Generated brief with source panel, checklist and questions](docs/02-brief-desktop.png)

![The live public build at 1440 px](docs/05-public-live.png)

## The evidence firewall

This is the product's main design rule:

- A line is **Confirmed** only when a verbatim quote exists in the pasted request.
- The quote is checked against the original text, not generated and trusted.
- A manual answer is **Human confirmed**, a separate state.
- An edit is marked **Edited**; it does not become a verified requirement.
- Missing and unclear items stay visible instead of being smoothed over.

That rule is what makes the brief useful in a real client conversation. A confident sentence is not evidence.

## Built with

- React 19 + TypeScript
- Vite 7
- A deterministic, rules-based extraction engine in `src/lib/parser.ts`
- Quote verification before a finding can be confirmed
- `localStorage` for local draft persistence
- Clipboard API for copy actions
- A Blob download for the Markdown export
- No server, database, account system or external AI API in this round

## Run locally

```bash
npm install
npm run dev
```

Open the Vite URL, normally `http://localhost:5173/briefready/`.

Build the production bundle:

```bash
npm run build
```

Preview the production build:

```bash
npm run preview
```

Run the parser smoke test:

```bash
npm run test:parser
```

## Project structure

```text
src/
  App.tsx              input screen, brief screen, editing, copy and download
  main.tsx             React entry point
  styles.css           responsive product UI and print styles
  lib/
    parser.ts          extraction, quote verification, status and question logic
    types.ts           data model and section definitions
    samples.ts         three demo requests
    format.ts          brief and question copy/Markdown formatting
scripts/
  test-parser.ts       parser smoke test
  qa-app.cjs           browser QA script used during the build
```

## What was tested

The build was tested in Chromium at desktop (`1440px`) and mobile (`390px`) widths:

- All three sample requests parse and render.
- Confirmed lines carry verified quotes.
- Missing and unclear lines generate client questions.
- Editing a finding updates the brief and marks it edited.
- Resolving a finding produces a `human confirmed` state and removes that question.
- Copy brief includes the original request, status key, brief, checklist and questions.
- Copy questions works.
- Markdown download works.
- Draft survives a page refresh.
- Production build succeeds with TypeScript checks.

## Deployment

The production bundle is deployed to GitHub Pages from the `gh-pages` branch:

```text
https://manish27-tech.github.io/briefready/
```

The Vite base path is `/briefready/`.

## Round 3: three meaningful improvements

1. **A guarded LLM extraction layer.** Use a language model to handle messier, multi-message requests, but require every proposed requirement to pass the same quote-verification firewall. Quotes that cannot be matched are downgraded, not trusted. This adds coverage without weakening the evidence rule.
2. **A review workspace for client and builder.** Share a read-only brief link, let the client answer questions inline, and keep a decision log with timestamps and ownership. Export to PDF/DOCX and a clean scope table for proposals.
3. **A reusable requirement library and handoff.** Save recurring project patterns, compare a new request against past scope, and generate a structured handoff for design and development. This turns a one-off brief into a repeatable studio workflow.

## Team

**Vibe Coders**

- Manish Pandey
- Kiran Pandey

Built for the BriefReady Round 2 challenge.
