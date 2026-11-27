# Tasks

## 1. Core editing logic

- [x] 1.1 Add `editTodo(todos, id, text)` to `todo-core.js`. It trims the text and returns the same array when the text is blank or the id is unknown. Add tests in `todo-core.test.js` for: trimming, blank text returning the same array, unknown id returning the same array, `done` and the other fields kept, and the input not being mutated. Verify `npm test` passes.

## 2. Edit mode in the page

- [x] 2.1 Add `editingId` and `draft` refs to `index.html`. Double-clicking a task's text renders a text field in place of the text, then focuses and selects it after `nextTick`. Verify in the browser that double-clicking a task shows a focused field containing its text, and that only one row is ever in edit mode.
- [x] 2.2 Add `commitEdit()`, which does nothing when `editingId` is null and otherwise calls `editTodo`, and `cancelEdit()`. Wire Enter and blur to `commitEdit()` and Escape to `cancelEdit()`. Verify in the browser: Enter saves trimmed text, clicking away saves, Escape keeps the old text, blank text reverts, double-clicking another task saves the current edit first, a done task stays done after editing, and an edit survives a reload.
- [x] 2.3 Style the edit field to fit the row (same font size, no layout shift on the checkbox or the x button). Verify visually in the browser.
