# Proposal

## Why

Once tasks have priorities and due dates, a single unfiltered list makes it hard to answer "what's urgent?" or "what's late?". Filters narrow the list, and counts on the filter tabs show how much is in each group before you click.

## What Changes

- A status filter with the tabs **All / Active / Done / Overdue**. Overdue is the subset of Active tasks that are past due.
- A priority dropdown: **any / high / normal / low**.
- The list shows tasks that match both filters.
- Each status tab shows a count of its tasks, using the current priority filter, so a tab's number always matches the list you get when you click it.
- The footer still shows "X of Y remaining" for all tasks, whatever the filters.
- The filter choices are saved to localStorage and restored on reload.
- A task that stops matching the filters after an edit drops out of the list once it is saved.
- When the filters match nothing but tasks exist, the list says "No matching tasks." instead of "No tasks yet."
- Sorting is out of scope. Tasks keep the order they were added in.

## Capabilities

### New Capabilities

None.

### Modified Capabilities
- `todo-list`: adds requirements for status and priority filtering, tab counts, the footer count, saving the filters, and the empty-filter message. This assumes `task-editing` and `priority-and-due-dates` have been archived first.

## Impact

- `todo-core.js`: pure filtering and counting functions that take the current time as a parameter, plus loading and saving for the filter state. Tests are added to `todo-core.test.js`.
- `index.html`: the filter tabs with counts, the priority dropdown, a saved filter state, and the new empty message.
- Storage: a new localStorage key for the filter state. The task data format doesn't change.
- Depends on `priority-and-due-dates` (`priority`, `due`, `isOverdue`, the page's `now`).
