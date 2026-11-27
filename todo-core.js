// Pure to-do list logic. Every function returns a new array and never mutates its input.

const defaultId = () => Date.now() + Math.random();

const PRIORITIES = ['low', 'normal', 'high'];
// Local clock time, no timezone: 'YYYY-MM-DD' (date only) or 'YYYY-MM-DDTHH:mm'.
const DUE_FORMAT = /^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2})?$/;

const isValidPriority = p => PRIORITIES.includes(p);
const isValidDue = d => typeof d === 'string' && DUE_FORMAT.test(d);

export function addTodo(todos, text, makeId = defaultId) {
  const trimmed = text.trim();
  if (!trimmed) return todos;
  return [...todos, { id: makeId(), text: trimmed, done: false, priority: 'normal', due: null }];
}

export function toggleTodo(todos, id) {
  return todos.map(t => (t.id === id ? { ...t, done: !t.done } : t));
}

export function removeTodo(todos, id) {
  return todos.filter(t => t.id !== id);
}

// Applies the valid parts of `changes` ({ text, priority, due }) to one task. Blank text keeps the
// old text; invalid priority/due values are ignored. Returns the same array when nothing changes.
export function updateTodo(todos, id, changes) {
  const task = todos.find(t => t.id === id);
  if (!task) return todos;

  const next = { ...task };
  const text = typeof changes.text === 'string' ? changes.text.trim() : '';
  if (text) next.text = text;
  if (isValidPriority(changes.priority)) next.priority = changes.priority;
  if (changes.due === null || isValidDue(changes.due)) next.due = changes.due;

  const changed = Object.keys(next).some(key => next[key] !== task[key]);
  return changed ? todos.map(t => (t === task ? next : t)) : todos;
}

const pad = n => String(n).padStart(2, '0');

// Overdue: not done, and `now` (a Date) is past the due minute, or past the due day for a date-only
// due. Compares zero-padded local-time strings, so nothing is parsed with new Date(string).
export function isOverdue(todo, now) {
  if (todo.done || !todo.due) return false;
  const today = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
  if (todo.due.length === 10) return today > todo.due;
  return `${today}T${pad(now.getHours())}:${pad(now.getMinutes())}` > todo.due;
}

export function editTodo(todos, id, text) {
  return updateTodo(todos, id, { text });
}

export function serialize(todos) {
  return JSON.stringify(todos);
}

function isLoadableTask(entry) {
  return entry !== null && typeof entry === 'object' && typeof entry.text === 'string' && entry.text.trim() !== '';
}

function normalizeTodo(entry) {
  return {
    id: entry.id ?? defaultId(),
    text: entry.text,
    done: entry.done === true,
    priority: isValidPriority(entry.priority) ? entry.priority : 'normal',
    due: isValidDue(entry.due) ? entry.due : null,
  };
}

export function deserialize(raw) {
  try {
    const data = JSON.parse(raw);
    return Array.isArray(data) ? data.filter(isLoadableTask).map(normalizeTodo) : [];
  } catch {
    return [];
  }
}

// Filter state: { status: 'all'|'active'|'done'|'overdue', priority: 'any'|'low'|'normal'|'high' }.
const STATUS_MATCHERS = {
  all: () => true,
  active: (todo) => !todo.done,
  done: (todo) => todo.done,
  overdue: (todo, now) => isOverdue(todo, now),
};
const STATUSES = Object.keys(STATUS_MATCHERS);
const DEFAULT_FILTER = { status: 'all', priority: 'any' };

export function serializeFilter(filter) {
  return JSON.stringify(filter);
}

// Each field falls back to its default on its own, so one bad value does not reset the other.
export function deserializeFilter(raw) {
  let data = null;
  try {
    data = JSON.parse(raw);
  } catch {
    // Unparseable: every field falls back below.
  }
  const status = data?.status;
  const priority = data?.priority;
  return {
    status: STATUSES.includes(status) ? status : DEFAULT_FILTER.status,
    priority: priority === 'any' || isValidPriority(priority) ? priority : DEFAULT_FILTER.priority,
  };
}

// The single predicate behind both the visible list and the tab counts, so they cannot disagree.
export function matchesFilter(todo, filter, now) {
  const statusMatches = STATUS_MATCHERS[filter.status](todo, now);
  const priorityMatches = filter.priority === 'any' || todo.priority === filter.priority;
  return statusMatches && priorityMatches;
}

export function filterTodos(todos, filter, now) {
  return todos.filter(todo => matchesFilter(todo, filter, now));
}

// How many tasks each status tab would show under the given priority filter.
export function countByStatus(todos, priority, now) {
  return Object.fromEntries(
    STATUSES.map(status => [status, filterTodos(todos, { status, priority }, now).length]),
  );
}
