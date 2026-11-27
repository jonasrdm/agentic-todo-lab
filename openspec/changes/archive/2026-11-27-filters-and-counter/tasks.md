# Tasks

## 1. Core filtering and counting

- [x] 1.1 Add `serializeFilter` and `deserializeFilter` with a fallback to `{ status: 'all', priority: 'any' }` for each field. Add tests for: a valid round-trip, missing input, invalid JSON, and one invalid field leaving the other untouched. Verify `npm test` passes.
- [x] 1.2 Add `matchesFilter(todo, filter, now)` and `filterTodos(todos, filter, now)`. Add tests for each status (including Active containing overdue tasks and done tasks never counting as overdue), each priority, the combined Overdue + high scenario, and the original order being kept. Verify `npm test` passes.
- [x] 1.3 Add `countByStatus(todos, priority, now)` built on `filterTodos`. Add tests for the spec's count scenarios (7 tasks with any priority, then with high). Verify `npm test` passes.

## 2. Filter UI

- [x] 2.1 Add the `filter` ref, loaded from and saved to the `todo-filter` key, and render the status tab group (with `aria-pressed`) and the labelled priority `<select>`. Verify in the browser: the selection changes and is still there after a reload, and setting `todo-filter` to an invalid value falls back to All / any.
- [x] 2.2 Render the list from `visible`, show counts from `counts` on each tab, keep the footer on all tasks, and add the "No matching tasks." message. Verify in the browser: combined filters show the right tasks, the tab counts change with the priority filter, the footer ignores the filters, lowering a task's priority under the high filter removes it after saving, and the Overdue count goes up within about a minute when a task's due time passes.
