# Proposal

## Why

Every task currently counts as equally urgent and has no deadline, so you can't see what matters or what is late. Adding priority and due dates gives tasks that information, and the `filters-and-counter` change will filter and count by it.

## What Changes

- Every task has a priority: `low`, `normal` or `high`. New tasks start as `normal`.
- A task can have an optional due date, with an optional time. With no time, any time that day is fine.
- A task is overdue once its due time has passed or, for a date-only due date, once that day has passed. A done task is never overdue.
- Priority and due date are set in edit mode, which `task-editing` introduces. The time field appears only once a date is set, and a clear control removes the due date.
- Each row shows a priority badge and, when one is set, a due badge ("Dec 1" or "Dec 1, 09:00"), highlighted when overdue.
- Saved data gets more fields. Tasks saved before this change load with `normal` priority and no due date, and broken saved data is cleaned up when the list loads instead of reaching the page.

## Capabilities

### New Capabilities

None.

### Modified Capabilities
- `todo-list`: adds requirements for task priority, due dates, the overdue rule, row badges, and loading older or broken saved data. This assumes `task-editing` has been archived first, since that change creates the `todo-list` spec.

## Impact

- `todo-core.js`: task normalization while loading, updating priority and due date, and an overdue check that takes the current time as a parameter. Tests are added to `todo-core.test.js`.
- `index.html`: priority and due-date controls in edit mode, row badges, and a regularly updated "now" so overdue badges change without a reload.
- Data format: tasks become `{ id, text, done, priority, due }`. This is backward compatible, because older data is upgraded when it loads.
- Depends on `task-editing` (edit mode).
