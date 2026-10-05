# Road to the US — CR-1 visa tracker

Personal dashboard for Harry (UK citizen) and Lauren (US citizen, Florida) tracking a
CR-1 spousal immigrant visa: Florida marriage → I-130 (USCIS, filed online) → NVC (CEAC)
→ medical + interview at US Embassy London → entry → conditional green card → I-751.

## Structure
- `index.html` — layout only.
- `process.js` — **all process content**: key dates, phases/tasks (owner, due rules,
  detail text), fees, links. Change the process here, not in app.js.
- `app.js` — rendering, date maths, persistence. Vanilla JS, no build step, no deps.
- `styles.css` — design tokens on `:root`, dark mode via `prefers-color-scheme`.

## Conventions
- Must keep working when opened directly via `file://` — so classic `<script>` tags,
  no ES modules, no fetch of local files.
- State lives in `localStorage` under `cr1-visa-tracker-v1`. Export/Import JSON is how
  the two of them sync. If you change the state shape, keep `load()` backward compatible.
- Task keys are `<phaseId>.<taskId>` — renaming an id orphans saved progress.
- Due rules: `{ from: '<dateKey>', days: N }` or `{ from: '<dateKey>', months: N }`.
- Fee amounts marked `verify: true` must be confirmed on uscis.gov / travel.state.gov.

## Key rules encoded
- Florida licence: valid 60 days; 3-day wait for FL residents unless both did the course.
- Licence returned by officiant within 10 days of ceremony.
- ESTA: leave by entry date + 89 days (90-day stay incl. arrival day).
- I-130 estimate: 10–17 months after filing (typical 2026 range).
- I-751 window: 21–24 months after US entry on the immigrant visa.

## Ideas not built yet
- Shared sync (e.g. small backend or a JSON file in a shared folder).
- Email/calendar reminders for due dates (.ics export).
- Document vault links per task.
