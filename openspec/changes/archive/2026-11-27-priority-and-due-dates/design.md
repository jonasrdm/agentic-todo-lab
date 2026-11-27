# Design

## Context

This builds on `task-editing`: the core already has `editTodo`, and the page has `editingId`, `draft` and a single `commitEdit()` path. Today `deserialize` lets any array through as it is. This change adds two fields to every saved task, so older saved data has to load cleanly. The core is pure and has no clock, and the overdue check must stay testable.

## Goals / Non-Goals

**Goals:**
- Use one stored shape for all three due-date cases: none, date only, and date with time.
- Clean up bad saved data in one place, when the list loads.
- Decide overdue with code that takes the current time as a parameter.

**Non-Goals:**
- Sorting by priority or due date (left out of scope on purpose).
- Timezone conversion and syncing between devices.
- Setting priority or due date in the add form. New tasks always start as `normal` with no due date.
- Reminders or notifications.

## Decisions

### Task shape
`{ id, text, done, priority: 'low'|'normal'|'high', due: null | 'YYYY-MM-DD' | 'YYYY-MM-DDTHH:mm' }`
- `due` is local clock time with no timezone. It is exactly what `<input type="date">` produces, or that plus `'T' +` the value of `<input type="time">`.
- *Alternative:* a UTC ISO timestamp. Rejected: the app runs on one device, a date-only due date has no real point in time, and UTC would need converting in both directions for the input fields.

### Overdue by comparing strings, with the current time passed in
`isOverdue(todo, now)` turns `now` (a `Date`) into local `today = 'YYYY-MM-DD'` and `nowMinute = 'YYYY-MM-DDTHH:mm'` strings, using `getFullYear/getMonth/getDate/getHours/getMinutes`. Then:
- If `done` is true, or `due` is null, the task is not overdue.
- For a date-only due (length 10), the task is overdue when `today > due`.
- For a due date with time (length 16), the task is overdue when `nowMinute > due`.

Both formats are zero-padded with the fields in order, so comparing the strings gives the same answer as comparing the dates. Nothing is parsed with `new Date(string)`, which avoids its UTC-versus-local surprises. The check works to the minute, so a task due at 09:00 becomes overdue at 09:01, which matches the spec scenarios.

### Normalizing on load
`deserialize(raw)` parses the JSON, keeps only entries that are objects with a non-empty string `text`, and passes each through `normalizeTodo`:
- `priority`: kept if it is one of the three values, otherwise `'normal'`.
- `due`: kept if it matches `^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2})?$`, otherwise `null`.
- `done`: `=== true`. `id` is kept, or assigned when missing.

`addTodo` creates tasks with `priority: 'normal', due: null`. Cleaning up once when loading means every other function can trust the data.

### Updating a task: `updateTodo(todos, id, changes)`
This replaces the single-field `editTodo` as the function the page calls on commit. `changes` can include `text`, `priority` and `due`. A blank or missing `text` leaves the text as it was (the existing blank-edit rule), while valid `priority` and `due` values are still applied. Invalid values are ignored. If nothing actually changes, it returns the same array. `editTodo` stays as a thin wrapper, so its tests still apply.

### The edit row commits when focus leaves the whole row
Edit mode now contains text, priority, date, time and clear controls. The commit trigger moves from the text field's `blur` to the row's `focusout`. It commits only when `event.relatedTarget` is outside the row. Enter, from any control, commits. Escape cancels. The page keeps `draft` as `{ text, priority, date, time }`, and `due` is built at commit time: `date ? (time ? date + 'T' + time : date) : null`. The time control renders only when `draft.date` is set, and clearing the date also clears the time.

### A regularly updated `now` in the page
The page holds `now = ref(new Date())` and updates it every 60 seconds with `setInterval`. Badges and (in `filters-and-counter`) the filters depend on it, so overdue states update without a reload.

### Badge formatting
Use `Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric' })`, and add `year` when it differs from the current year. Add `hour: '2-digit', minute: '2-digit'` when a time is set. The date parts come from the string itself, using `new Date(y, m-1, d, hh, mm)` (local), not `new Date(string)`. The overdue badge gets an `overdue` class (red). Priority shows as a small text badge with its own class for each level.

## Risks / Trade-offs

- [A Date-only due date edited to have a time becomes a different string, and the edit field must stay in step] → `draft` keeps the date and time separately and only joins them at commit time.
- [Clock changes or a laptop waking from sleep leave `now` up to 60 seconds out of date] → Acceptable for a to-do list. It catches up on the next tick.
- [Dropping junk entries while loading is lossy] → Only entries that couldn't be shown anyway (not objects, or with no text) are dropped. Everything shown before this change still loads.
- [Showing a `normal` badge on every row could make the list busy] → Accepted as decided. The badge for `normal` can be styled to be quiet.

## Migration Plan

No separate migration step is needed: older `{ id, text, done }` data is upgraded in memory when it loads and saved in the new shape the next time the list changes. Rolling back to the previous version still works, because extra fields are ignored by the old page.
