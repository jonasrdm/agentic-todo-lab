# Design

## Context

After `priority-and-due-dates`, every loaded task has a valid `priority` and `due`, the core has `isOverdue(todo, now)`, and the page holds a `now` ref that updates every minute. The rules for matching and counting need to be testable in the core, like the other task logic.

## Goals / Non-Goals

**Goals:**
- Decide matching in one place, so the list and the counts can't disagree.
- Keep the filter state separate from the task data.

**Non-Goals:**
- Sorting, text search, or filters on due-date ranges.
- Linking the filter state to the URL (for example `#/active`).
- Multi-select filters.

## Decisions

### Filter state and storage
`filter = { status: 'all'|'active'|'done'|'overdue', priority: 'any'|'high'|'normal'|'low' }`, saved as JSON under its own localStorage key, `todo-filter`. `serializeFilter` and `deserializeFilter` in the core fall back to `{ status: 'all', priority: 'any' }` field by field, so a bad value in one field doesn't reset the other.
- *Alternative:* store it in the same key as the tasks. Rejected, because it would change the task data format and mix UI preferences with data.

### One matching predicate
`matchesFilter(todo, filter, now)`:
- status: `all` matches everything. `active` matches `!done`. `done` matches `done`. `overdue` matches `isOverdue(todo, now)`, which is already false for done tasks.
- priority: `any` matches everything. Otherwise `todo.priority === filter.priority`.
- The result is both checks combined.

`filterTodos(todos, filter, now)` is `todos.filter(...)` with that predicate, so the order the tasks were added in is kept.

### Counts reuse the predicate
`countByStatus(todos, priority, now)` returns `{ all, active, done, overdue }`, with each value being `filterTodos(todos, { status: s, priority }, now).length`. Because the tabs and the list use the same predicate, a tab's count always matches what clicking it shows. With few tasks, the four passes over the list cost nothing worth optimizing.

### Page wiring
- `filter = ref(deserializeFilter(localStorage.getItem('todo-filter')))`, saved through a `watch`.
- `visible = computed(() => filterTodos(tasks.value, filter.value, now.value))`, and the `v-for` loops over `visible`.
- `counts = computed(() => countByStatus(tasks.value, filter.value.priority, now.value))`.
- The footer's existing `remaining` and `tasks.length` stay as they are, counting all tasks.
- Empty message: `tasks.length === 0` shows "No tasks yet.", and `visible.length === 0` otherwise shows "No matching tasks.".
- The status tabs are buttons in a group, and the selected one has `aria-pressed="true"`. The priority filter is a labelled `<select>`.

### A task being edited stays visible until it's saved
`visible` is computed from `tasks`, which only changes on commit, and the edit draft lives in `draft`. A task being edited stays visible while you change its priority, and drops out after you save, as the spec says. No extra state is needed for this.

## Risks / Trade-offs

- [A task can disappear right after you add it, when the Done or Overdue tab is selected (new tasks are never done or overdue)] → Accepted for now, and the tab counts make it clear where it went. A later change could switch to All when you add a task.
- [Overdue counts change once a minute, so tabs may update while you look at them] → This is what the spec asks for. The 60-second update from the previous change already bounds how often it happens.
- [The filter is saved per browser, not per list] → Fine, because there is only one list.
