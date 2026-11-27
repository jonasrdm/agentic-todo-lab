# Design

## Context

All of the to-do logic lives in `todo-core.js` as pure functions that return a new array and never change their input. `index.html` (Vue 3 from a CDN, no build step) keeps a `tasks` ref, replaces it with whatever the core functions return, and saves it to localStorage through a deep `watch`. Editing should follow the same pattern.

## Goals / Non-Goals

**Goals:**
- Add the edit rules to the core so they can be tested without a browser.
- Keep edit-mode state out of the saved data.

**Non-Goals:**
- Entering edit mode from the keyboard (for example, Enter or F2 on a focused row). It can be added later.
- Undo, or a history of edits.
- Editing several tasks at once.

## Decisions

### `editTodo(todos, id, text)` in the core
It trims `text`. If the result is blank, or no task has `id`, it returns **the same array**, so the caller can tell nothing happened, just as `addTodo` does for blank input. Otherwise it returns a new array in which that task has the trimmed text and keeps all its other fields.
- *Alternative:* return a status flag. Rejected, because checking for the same array is already how `addTodo` works.

### Edit state lives in the page, not in the tasks
The page keeps two refs, `editingId` (null or the id of the task being edited) and `draft` (the text typed so far). Nothing to do with edit mode is written to the task objects, so it is never saved. Since there's only one `editingId`, only one task can be in edit mode at a time.
- *Alternative:* an `editing` flag on each task. Rejected, because it would be saved to localStorage and could leave a task stuck in edit mode after a reload.

### One commit path, protected against running twice
`commitEdit()` returns early when `editingId` is null. It calls `editTodo`, then clears `editingId`. Enter calls `commitEdit()`. When the field disappears it fires `blur`, which calls `commitEdit()` again, and that second call does nothing. Escape sets `editingId = null` **before** the field disappears, so the `blur` that follows also does nothing and the old text stays.
- Double-clicking another task blurs the current field first, so the current edit is saved before the new one starts, as the spec requires.

### Focusing the field
After `editingId` is set, wait for `nextTick`, then focus and select the field through a template ref. Only one edit field is ever rendered, so a single ref is enough.

## Risks / Trade-offs

- [Double-click also selects the text under the pointer] → The text field replaces the text right away, and the app selects the field's contents itself, so this does no harm.
- [On touch devices, double-tap may zoom instead of firing `dblclick`] → Accepted for now. Keyboard and touch entry can be added in a later change.
- [`priority-and-due-dates` will add more fields to edit mode, and blurring one field to move to the next would save too early] → That change moves the "focus leaves" check from the text field to the whole edit row. `commitEdit()` stays the only commit path.
