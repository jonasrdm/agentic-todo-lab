# Proposal

## Why

Once a task is added, its text can't be changed. Fixing a typo or rewording a task means deleting it and adding it again, which also loses its done state. Editing comes first because it doesn't depend on the other planned changes, and `priority-and-due-dates` will reuse its edit mode.

## What Changes

- Double-clicking a task's text switches that row into edit mode, with a text field that already holds the current text and has focus.
- Enter, or moving focus away, saves the trimmed text. Escape cancels and keeps the old text.
- Saving blank text reverts to the previous text. It never deletes the task, because removing stays a deliberate click on the x.
- Only one task can be in edit mode at a time.
- Edited text is saved to localStorage like any other change.

## Capabilities

### New Capabilities
- `todo-list`: the user-facing to-do list. This change adds the requirements for editing a task's text. Later changes add requirements for priority, due dates, filtering and counting.

### Modified Capabilities

None. No specs exist yet.

## Impact

- `todo-core.js`: a new pure function for editing a task's text, with tests in `todo-core.test.js`.
- `index.html`: editing state, a double-click handler, an inline text field and key handling.
- Data format: unchanged (`{ id, text, done }`).
