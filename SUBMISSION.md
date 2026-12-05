# BriefReady — Round 2 submission

**Team:** Vibe Coders  
**Team leader:** Manish Pandey  
**Team members:** Manish Pandey, Kiran Pandey  
**Build date:** 5 December 2026

## 1. Working project link

https://manish27-tech.github.io/briefready/

The link opens the product directly. There is no login, setup screen or walkthrough. Paste a request (or press one of the three examples) and the full workflow is usable.

## 2. Source-code repository

https://github.com/Manish27-tech/briefready

The repository includes the complete React/TypeScript source, the deterministic parser, the three sample requests, the parser test, the browser QA script, this submission note and the Round 2 PDF.

## 3. Updated project PDF

`docs/BriefReady_VibeCoders_Round2.pdf`

GitHub link: https://github.com/Manish27-tech/briefready/blob/main/docs/BriefReady_VibeCoders_Round2.pdf

The PDF covers the built product, screenshots, completed features, technical implementation, the changes from the Round 1 plan and the three Round 3 improvements.

## 4. Completed features

### Core workflow

- [x] Paste any project request into a large input.
- [x] Load one of three realistic demo requests (skincare website, sales dashboard, coffee brand identity).
- [x] Generate a draft brief in one action.
- [x] Keep the original request visible beside the brief.
- [x] Show project, goal, audience, pages, deliverables, features, content, timeline, budget, definition of done, roles and constraints.
- [x] Classify every line as **Confirmed**, **Unclear** or **Missing**.
- [x] Show a verbatim source quote on confirmed lines.
- [x] Verify each confirmed quote against the original request before displaying it.
- [x] Edit any brief line in place.
- [x] Mark edited lines without changing their evidence status.
- [x] Generate the client questions from unclear and missing items.
- [x] Prioritise questions (high, medium, low) and explain why each question matters.
- [x] Resolve a gap with the client's answer.
- [x] Mark a manual answer as **Human confirmed**, separate from a request quote.
- [x] Remove a resolved question from the question list.
- [x] Show decision-debt score and confirmed/unclear/missing counts.
- [x] Provide a deliverables checklist with owners/status flags where relevant.
- [x] Copy the complete brief to the clipboard.
- [x] Copy the client questions to the clipboard.
- [x] Download the brief and questions as a Markdown file.
- [x] Persist the current draft in `localStorage` across refreshes.
- [x] Reset to a new request.
- [x] Responsive layout for desktop and mobile.
- [x] Accessible labels, focus states and keyboard-friendly controls.
- [x] No login, backend, database, API key or secret required.

### Reliability and evidence

- [x] Confirmed status requires an exact quote.
- [x] A quote that cannot be matched is downgraded to unclear.
- [x] Missing items never get an invented quote.
- [x] Human answers are labelled separately.
- [x] The exported brief includes a status key so the labels cannot be misread.
- [x] The exported brief includes the original request.

### Product presentation

- [x] Editorial visual design built around a working document, not a marketing shell.
- [x] Source panel with vague wording highlighted.
- [x] Empty, partial and detailed requests all produce a usable brief.
- [x] Three distinct sample requests demonstrate different project types.
- [x] Mobile layout keeps the brief, checklist and questions usable.

## 5. Technology and implementation details

### Stack

- **React 19** for the interface and state.
- **TypeScript** for the data model and parser.
- **Vite 7** for development, production build and static deployment.
- **CSS** with custom properties, responsive breakpoints and print styles.
- No UI component library, so the layout and interaction model are fully controlled.
- **GitHub Pages** for the public build.

### Architecture

- `src/App.tsx` owns the two screens, draft state, local persistence, editing, resolving, copy and download.
- `src/lib/parser.ts` is a deterministic extraction engine:
  - splits the request into sentences;
  - looks for project type, industry, audience, pages, deliverables, features, content, timeline, budget, definition of done, roles and constraints;
  - applies explicit status rules for confirmed, unclear and missing;
  - verifies confirmed quotes against the original text;
  - generates questions and priorities from the unresolved findings.
- `src/lib/types.ts` defines the finding model, section metadata and status labels.
- `src/lib/format.ts` produces the copyable brief and question text, including the Markdown download.
- `src/lib/samples.ts` provides three complete demo requests.
- `src/styles.css` contains the full visual system and responsive behavior.

### Evidence model

Each finding carries:

```ts
{
  section, label, value,
  status: 'confirmed' | 'unclear' | 'missing',
  quote, reason, question, priority, weight,
  source: 'request' | 'human',
  edited, verified, checklist, checklistLabel
}
```

A confirmed finding is only accepted if `verifyQuote` can find its quote in the original request. The parser also checks that the quote actually appears as a contiguous string, not just as a bag of words.

### Data and privacy

- The request never leaves the browser.
- Drafts are stored only in the browser's `localStorage` under `briefready.round2.draft.v1`.
- There is no analytics, tracking pixel or server-side storage.
- The copy and download actions are entirely local.

### Deployment

- Vite base path: `/briefready/`.
- Production bundle built with `npm run build`.
- `dist` published to the `gh-pages` branch.
- Public URL: https://manish27-tech.github.io/briefready/

## 6. Changes made to the original plan

The Round 1 plan proposed a **Next.js application with a Gemini API extraction layer**. Round 2 deliberately changes the implementation while keeping the product promise.

### What changed

1. **From Next.js to a static Vite + React build.**
   - The core experience is client-only: paste, parse, edit, copy.
   - A static build removes server cold starts, deployment secrets and a whole class of failure modes.
   - The public link works immediately and can be judged without a walkthrough.

2. **From an LLM-first parser to a deterministic extraction engine.**
   - The critical requirement is not "sounding smart". It is keeping confirmed requirements separate from guesses.
   - A rules-based engine can guarantee that a confirmed line has an exact quote.
   - It also makes the demo repeatable: the same request produces the same brief, which is important for judging and debugging.
   - The engine is intentionally transparent; a reader can see why a line is confirmed, unclear or missing.

3. **No login, no database, no API key.**
   - The brief is a personal working document in this round.
   - Local persistence gives the useful part of an account (the draft survives a refresh) without adding a signup wall before the product has proved value.
   - This keeps the judge's path to the core workflow short.

4. **A narrower, sharper output.**
   - The brief is built around 12 decision areas rather than a generic summary.
   - Every unclear or missing area becomes a question that can actually be sent to a client.
   - The "decision debt" score makes the cost of unresolved scope visible.

5. **An explicit evidence firewall.**
   - Confirmed, human confirmed and edited are three separate states.
   - This is a stronger and more honest model than a single confidence score.

### Why this is not a retreat from the original idea

The original idea was to shorten the distance between a vague request and a brief a team can act on. Round 2 proves the hard part of that idea: **the evidence model and the review workflow**. The LLM can be added later as an extraction accelerator behind the same quote firewall. The product does not depend on the model to be useful.

## 7. Three meaningful improvements for Round 3

### 1. Guarded LLM extraction for messy, multi-message requests

**Problem:** Real requests arrive as a long email thread, a WhatsApp dump or a call transcript. A rules engine handles clean paragraphs well but misses unusual phrasing and implied scope.

**Round 3:** Add an LLM extraction adapter that proposes candidate findings and quotes. Every proposed quote must pass the existing verification step. Unverifiable candidates are downgraded to unclear or dropped. The model can also merge duplicate requirements and detect contradictions across messages.

**Why it matters:** This raises coverage without weakening the evidence rule. The product stays honest even when the input is messy.

### 2. A shared review workspace with a decision log

**Problem:** The brief is currently a single-player document. The client still has to answer questions in email, and the team still has to copy the answers back.

**Round 3:** Add a read-only share link, inline client answers, timestamps, ownership and a decision log. Every answer becomes a human-confirmed update with a visible history. Add PDF/DOCX export and a scope-table view for proposals.

**Why it matters:** This closes the loop between "we found the gaps" and "the client has decided". It turns the brief into a collaboration surface rather than a one-time artifact.

### 3. Reusable requirement patterns and a design/development handoff

**Problem:** Studios answer the same categories of questions on every project, but the knowledge stays in individual heads and old documents.

**Round 3:** Save project templates and recurring requirement patterns, compare a new request against past scope, and generate a structured handoff for design and development (page list, feature list, content owners, acceptance criteria).

**Why it matters:** This turns a successful brief into a repeatable studio workflow. It is the difference between a useful demo and a product a team would pay for.

## Verification notes

- Production build passes TypeScript checks and Vite bundling.
- The parser smoke test runs against multiple request styles.
- Browser QA covers desktop and mobile, all three samples, editing, resolving, copying, downloading and refresh persistence.
- The public URL was checked on 5 December 2026: HTTP 200, the product title loads, the skincare sample produces 13 findings and 9 questions, and the browser console has no errors.
- The public deployment is a static GitHub Pages build; no server or secret is required.
- The Round 2 work does not claim a login system, team collaboration or LLM extraction, because those are Round 3 scope.

## Contacts

**Manish Pandey**  
sudhir2007.27@gmail.com  
Chandigarh University

**Kiran Pandey**  
6303348234  
Gokaraju Rangaraju Institute of Engineering and Technology
