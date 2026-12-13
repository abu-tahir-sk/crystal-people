# Crystal People

Live site: https://crystal-people-seven.vercel.app/

A small performance-review tool for Crystal Group. A manager scores three dimensions and writes one comment per person per month; the employee reads the same review in a timeline. AI drafts, audits and summarises — it never scores.

Built as a hiring assignment prototype: Next.js 15 (App Router), React 19, Tailwind v4, Supabase for storage, one OpenAI-compatible endpoint for the AI.

---

## Running it

```bash
npm install
npm run dev
```

Open <http://localhost:3000>. Nothing else is required — with no environment variables the app runs against an in-memory store seeded with 20 people and four months of reviews. AI features call real models through free keyless endpoints, and fall back to a deterministic rules engine if every endpoint is unreachable. Both are labelled in the UI so a demo is never mistaken for production.

### Accounts

All seeded emails share the password `crystal2026`.

| Role | Email |
| --- | --- |
| Manager | `manager@crystal.group` |
| Employee | `nusrat.jahan@crystal.group` |
| Employee | `anika.tabassum@crystal.group` |

Any of the 20 seeded `@crystal.group` addresses signs in as that employee. The sign-in page lists three of them and fills the form on click.

---

## What is in it

**Manager**

- `/manager` — the current cycle: how many check-ins are filed, which departments are behind, who is below the 3.0 line, and the roster sorted by score.
- `/manager/reviews` — filed versus open, with the open list ordered by last known score so the difficult conversations come first.
- `/manager/review/[id]` — the scoring form. Three 1–5 dimensions, a written comment, an AI draft, and a check that the comment does not contradict the numbers.
- `/manager/team` — the whole directory with department averages.
- `/manager/people/[id]` — one person's history, trend and the assistant's three-month read.
- `/manager/assistant` — questions over the cycle ("who hasn't been reviewed?", "who improved most?").

**Employee**

- `/employee` — current scores, a three-dimension trend chart, the full timeline of comments, and a plain-English summary of the last three months with two or three actions for the next thirty days.

**Reference**

- `/guide` — the rubric, the cycle rules, and exactly what the assistant is and is not allowed to do.

---

## Data

One row per person per month, enforced by `unique (employee_id, period)`. Re-filing a month updates the row instead of adding a second one; the employee timeline is therefore always one comment per cycle.

```
employees(id, name, email, title, department, joined_at, manager_id)
reviews(id, employee_id, period, output_quality, attendance, teamwork,
        comment, created_by, created_at, updated_at)
```

`src/lib/store.ts` is the only module that knows where the data lives. It serves Supabase when both `NEXT_PUBLIC_SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` are set, and the demo store otherwise. Pages never branch on the backend.

### Switching on Supabase

1. Create a project at [supabase.com](https://supabase.com).
2. In the SQL editor, run `supabase/schema.sql`, then `supabase/seed.sql`.
3. Copy `.env.example` to `.env.local` and fill in:

```ini
NEXT_PUBLIC_SUPABASE_URL=https://<project>.supabase.co
SUPABASE_SERVICE_ROLE_KEY=<service role key>
AI_API_KEY=<key>            # optional; a free keyless provider is used by default
SESSION_SECRET=<any long random string>
```

4. Restart the dev server. The sidebar footer changes from "Local demo store" to "Connected to Supabase".

RLS is enabled and no anon policy is granted: the browser never queries Postgres. Every read and write goes through a server component or a server action holding the service role key, and the server decides what the session may see. A manager's session can reach the roster; an employee's session is scoped to its own row.

---

## The AI, and why it is wired this way

Four narrow jobs, one endpoint (`POST /api/ai`), and a rule attached to each:

| Intent | What it does | The rule |
| --- | --- | --- |
| `feedback` | Drafts a comment from the scores, the previous comments and an optional note from the manager | Must name a strength at 4–5 and a gap at 1–2. Never overwrites text without the manager choosing "Use this". |
| `consistency` | Checks a written comment against the three scores | Returns `aligned`, `note` or `conflict`, and quotes the phrase that caused the concern. Does not rewrite style. |
| `summary` | Three-month read for the employee, plus 2–3 actions for the next 30 days | Must not call flat scores excellent, and must not promise a promotion. |
| `ask` | Answers questions about the cycle | Counts and averages are computed on the server and passed in as a snapshot. The prompt forbids inventing numbers and requires naming people from the snapshot. |

Three deliberate choices:

**The model never produces a score.** Scores are the manager's judgement and carry consequences. Asking a model to grade a colleague invites exactly the bias the rubric exists to limit. The AI works around the score: before it (draft), after it (audit), and downstream of it (summary).

**Numbers are computed, not generated.** For `ask`, `src/lib/snapshot.ts` builds the cycle's counts, department averages, deltas and pending names in code, then hands the model a compact snapshot. This removes the most common failure mode of a chat-over-data feature — a confident, wrong average — because the answer is constrained to figures that were calculated before the prompt was written.

**The audit is a separate call with a single job.** Asking one prompt to both draft and judge produces a model that agrees with itself. The audit receives only the scores and the comment, and returns a verdict with a quote; it never sees the draft it might otherwise defend.

Provider details: any OpenAI-compatible base URL. With `AI_API_KEY` set, the app uses that provider (Groq's `llama-3.3-70b-versatile` is a good free default). With no key, drafting and the employee summary go to Pollinations first for prose quality (one new reply every 45 seconds per IP), while the consistency audit and snapshot questions go to apiaifree first for speed (10,000 a day). Splitting by intent means a draft and its audit do not compete for the same quota. OVHcloud's anonymous models are a last resort; if everything fails, the rules engine answers. JSON mode, per-attempt timeouts, a fifty-second ceiling for the whole chain, a fifteen-minute cache for live results, and a 40-requests-per-five-minutes limiter per session. Failures are never cached, so a retry can recover; the footer names the model that actually answered and the latency.

### If the model is unavailable

Every intent has a deterministic fallback in `src/lib/ai-fallback.ts`: sentences assembled from the rubric and the actual comment text, keyword-derived flags, and the pre-computed snapshot. The footer then reads "Local rules engine", and the reason is logged on the server. Set `AI_DISABLE=1` to use this path deliberately. It is not a stub: the point is that a demo should degrade into something honest rather than something broken.

---

## Design

Deliberately quiet: warm paper (`#f3f0e9`), ink text, one pine accent, 1px hairlines instead of shadows, Instrument Serif for headings, IBM Plex Mono for labels and numerals. Charts are hand-rolled SVG (three small components in `src/components/Charts.tsx`) so the marks match the type — no chart library, no default palette, no gradients, no emoji.

The layout follows the job: the manager's day is a list of people and a form, so the roster is the widest thing on the page and the AI sits beside it as a tool, not a hero. The employee's page is read once a month, so it is allowed to be slower and more editorial.

---

## What I would do with more time

- **Real auth.** HMAC-signed cookies over a hardcoded directory are fine for a prototype and wrong for a product. Supabase Auth with a `manager_id` policy would replace both the cookie and the hand-written role guard.
- **A conversation, not a filing.** The review is currently a form. The thing managers actually lack is a record of what was agreed mid-month — a short note stream per person would make the monthly comment a summary rather than an act of memory.
- **Audit history.** The consistency check is valuable *over time*: if the same manager files praise with a 2 three cycles running, that is a calibration problem, and it should be visible as a trend, not caught one review at a time.
- **Comments as evidence.** Let the employee attach a one-line note to a review ("discussed, agreed") so the timeline records both sides. Today it only records the manager.
- **Richer trends.** Four months is enough to draw a line but not to claim a trend. A year of data would support honest comparisons (seasonality, department drift) and would let the summary say something the manager did not already know.
- **Postgres policies instead of a service key.** The service role key bypasses RLS by design. A production build should use per-request scoped tokens so a bug in one query cannot read another department's rows.

---

## Structure

```
src/
  app/
    login/                    sign-in page + client form
    (app)/                    authenticated shell (sidebar, guards)
      manager/                overview, cycle, team, person, assistant
      employee/               timeline and summary
      guide/                  rubric and rules
    api/ai/route.ts           the only AI endpoint
    actions.ts                sign in / sign out / file a review
  components/                 UI: roster, timeline, composer, charts, nav
  lib/
    store.ts                  Supabase or demo store, one interface
    ai.ts                     prompts, provider call, JSON parsing
    ai-fallback.ts            deterministic answers when no key is set
    snapshot.ts               server-side counts passed to the model
    session.ts                signed cookie, role guards
    rubric.ts                 dimensions, labels, averages
  data/demo.json              generated seed
scripts/build-seed.mjs        regenerates demo.json and supabase/seed.sql
supabase/schema.sql           tables, constraints, RLS
supabase/seed.sql             20 people, 70 reviews
```

Regenerate the seed with `node scripts/build-seed.mjs` (does not need a database).

---

## Limits

Accounts are hardcoded by design. There is no password reset, no notification email, and no audit trail beyond `created_at` / `updated_at`. The demo store resets when the server process restarts. Review periods are calendar months in Asia/Dhaka.
