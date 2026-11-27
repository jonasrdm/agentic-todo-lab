# Tasks

## 1. Core data model

- [x] 1.1 Add `normalizeTodo` and make `deserialize` drop junk entries and normalize the rest (priority defaults to `normal`, a badly formatted `due` becomes `null`). Add tests for: an old `{id,text,done}` task, an invalid priority, an invalid due, a date-only due and a due with time kept, and junk entries dropped. Verify `npm test` passes.
- [x] 1.2 Make `addTodo` create tasks with `priority: 'normal'` and `due: null`. Update the existing `addTodo` tests to expect the new fields. Verify `npm test` passes.
- [x] 1.3 Add `updateTodo(todos, id, changes)` for `text`, `priority` and `due`, where blank text keeps the old text but other fields still apply. Make `editTodo` a wrapper around it. Add tests for: priority only, due set and cleared, blank text with a new priority, invalid values ignored, the same array returned when nothing changes, and the input not mutated. Verify `npm test` passes and the existing `editTodo` tests still pass.
- [x] 1.4 Add `isOverdue(todo, now)`, which compares local-time strings. Add tests for each overdue scenario in the spec: timed at 08:59 and 09:01, date-only at 23:59 on its day and at 00:00 the next day, a done task, and no due date. Verify `npm test` passes.

## 2. Edit mode controls

- [x] 2.1 Change `draft` to `{ text, priority, date, time }` and add a priority `<select>`, a date input, a time input (shown only when a date is set) and a clear control to the edit row. Verify in the browser: the controls open with the task's current values, and the time field appears only after a date is picked.
- [x] 2.2 Move the commit trigger to the edit row's `focusout`, committing only when focus leaves the row. Enter commits from any control and Escape cancels. Commit through `updateTodo`. Verify in the browser: Tab moves between controls without saving, clicking outside saves, Escape restores the old priority and due date, blank text with a new priority keeps the text and saves the priority, and the change survives a reload.

## 3. Badges and time

- [x] 3.1 Add a `now` ref updated every 60 seconds, and render a priority badge and a due badge on each row ("Dec 1" or "Dec 1, 09:00", year added when it isn't the current year), with an `overdue` class from `isOverdue(task, now)`. Verify in the browser: the badges show correctly for date-only and timed tasks, and a task due one minute from now turns overdue within about a minute without a reload.
- [x] 3.2 Verify loading older data in the browser: put `[{"id":1,"text":"Buy milk","done":false}]` into the `todo-tasks` localStorage key, reload, and confirm the task shows as `normal` with no due date, then that it is saved in the new shape after the next change.
