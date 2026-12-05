# Round 2 submission message — Vibe Coders

## Links

- **Live product:** https://manish27-tech.github.io/briefready/
- **Source code:** https://github.com/Manish27-tech/briefready
- **Updated PDF:** https://github.com/Manish27-tech/briefready/blob/main/docs/BriefReady_VibeCoders_Round2.pdf
- **Detailed submission notes:** https://github.com/Manish27-tech/briefready/blob/main/SUBMISSION.md

## Team

**Vibe Coders** — Manish Pandey (team leader), Kiran Pandey.

## What is built

BriefReady turns one pasted client request into an editable, source-linked brief. It separates:

- **Confirmed** — the request contains a verbatim quote that passes an exact-string check.
- **Unclear** — the request mentions it, but the wording is too vague or conditional to act on.
- **Missing** — the request never mentions it.

The user can edit any finding, resolve a gap with the client's answer, work a deliverables checklist, and copy the brief, copy the questions or download Markdown. A manual answer is labelled **human confirmed**; it never becomes a quote from the request. The draft persists in `localStorage`.

## Completed features

- Paste any request or load one of three realistic samples.
- Audit 12 decision areas: project, goal, audience, pages, deliverables, features, content, timeline, budget, done, roles and constraints.
- Show a verified source quote on every confirmed line.
- Keep unclear and missing items visible instead of guessing.
- Generate prioritized client questions.
- Edit any field and mark it edited without changing its evidence status.
- Resolve a gap with a human-confirmed answer.
- Deliverables checklist and decision-debt score.
- Copy brief, copy questions and download Markdown.
- Local autosave, reset and responsive desktop/mobile layouts.
- No login, backend, database or API key.

## Technology / implementation

- React 19 + TypeScript
- Vite 7
- Deterministic rules-based parser in `src/lib/parser.ts`
- Exact quote verification before a finding can be confirmed
- `localStorage` draft persistence
- Clipboard API + Blob download
- Static GitHub Pages deployment at `/briefready/`
- 20-page Round 2 PDF with screenshots, feature list, implementation details, plan changes and Round 3 plan

## Changes from the original plan

Round 1 proposed Next.js + a Gemini extraction layer. Round 2 ships a static Vite + React app with a deterministic parser instead.

**Why:** the core loop is client-only; a static build removes server cold starts, secrets and deployment failure modes. A rules-based parser makes the central guarantee testable: a confirmed line must carry an exact quote. The LLM becomes a Round 3 accelerator behind the same verifier, not the source of truth. There is still no login, database or API key.

## Three meaningful Round 3 improvements

1. **Guarded LLM extraction** for long email threads and messy input. Every model-proposed quote must pass the existing exact-string verifier; unverifiable candidates are downgraded, not trusted.
2. **Shared review workspace** with a read-only share link, inline client answers, a timestamped decision log, owners and PDF/DOCX export. This closes the loop between finding gaps and getting decisions.
3. **Reusable requirement patterns and handoff** — save project templates, compare a new request against past scope, and generate a structured design/development handoff. This turns a one-off brief into a repeatable studio workflow.

## Verification

The public URL was checked on 5 December 2026:

- HTTP 200 and the product title loads.
- The skincare sample produces 13 findings and 9 questions.
- Desktop and mobile layouts load; the browser console has no errors.
- Production build passes TypeScript checks and Vite bundling.
- The PDF has 20 pages, 20 bookmarks, and page 19 contains the required team contacts.

I have not uploaded the PDF to Google Drive or submitted the official form. That remains for the team leader.
