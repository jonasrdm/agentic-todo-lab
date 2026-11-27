import { describe, it, expect } from 'vitest';
import { addTodo, toggleTodo, removeTodo, editTodo, updateTodo, isOverdue, serialize, deserialize, serializeFilter, deserializeFilter, matchesFilter, filterTodos, countByStatus } from './todo-core.js';

const sample = () => [
  { id: 1, text: 'Buy milk', done: false },
  { id: 2, text: 'Walk dog', done: true },
];

describe('addTodo', () => {
  it('appends a new, not-done task with the given id, normal priority and no due date', () => {
    const result = addTodo(sample(), 'Read book', () => 3);
    expect(result).toEqual([
      { id: 1, text: 'Buy milk', done: false },
      { id: 2, text: 'Walk dog', done: true },
      { id: 3, text: 'Read book', done: false, priority: 'normal', due: null },
    ]);
  });

  it('trims surrounding whitespace from the text', () => {
    const result = addTodo([], '   Read book  ', () => 7);
    expect(result).toEqual([{ id: 7, text: 'Read book', done: false, priority: 'normal', due: null }]);
  });

  it.each(['', '   ', '\t\n'])('returns the same array unchanged for blank text %j', (text) => {
    const todos = sample();
    const result = addTodo(todos, text, () => 99);
    expect(result).toBe(todos);
    expect(result).toEqual(sample());
  });

  it('does not mutate the input array', () => {
    const todos = sample();
    addTodo(todos, 'Read book', () => 3);
    expect(todos).toEqual(sample());
  });

  it('generates distinct ids by default', () => {
    const once = addTodo([], 'a');
    const twice = addTodo(once, 'b');
    expect(twice).toHaveLength(2);
    expect(twice[0].id).not.toBe(twice[1].id);
  });
});

describe('toggleTodo', () => {
  it('marks a not-done task as done', () => {
    const result = toggleTodo(sample(), 1);
    expect(result).toEqual([
      { id: 1, text: 'Buy milk', done: true },
      { id: 2, text: 'Walk dog', done: true },
    ]);
  });

  it('marks a done task as not done', () => {
    const result = toggleTodo(sample(), 2);
    expect(result).toEqual([
      { id: 1, text: 'Buy milk', done: false },
      { id: 2, text: 'Walk dog', done: false },
    ]);
  });

  it('leaves the list unchanged for an unknown id', () => {
    expect(toggleTodo(sample(), 42)).toEqual(sample());
  });

  it('does not mutate the input array or its tasks', () => {
    const todos = sample();
    toggleTodo(todos, 1);
    expect(todos).toEqual(sample());
  });
});

describe('removeTodo', () => {
  it('removes the task with the given id', () => {
    expect(removeTodo(sample(), 1)).toEqual([{ id: 2, text: 'Walk dog', done: true }]);
  });

  it('leaves the list unchanged for an unknown id', () => {
    expect(removeTodo(sample(), 42)).toEqual(sample());
  });

  it('does not mutate the input array', () => {
    const todos = sample();
    removeTodo(todos, 1);
    expect(todos).toEqual(sample());
  });
});

describe('editTodo', () => {
  it('replaces the text of the matching task with the trimmed text, keeping its other fields', () => {
    const result = editTodo(sample(), 2, '  Walk the dog ');
    expect(result).toEqual([
      { id: 1, text: 'Buy milk', done: false },
      { id: 2, text: 'Walk the dog', done: true },
    ]);
  });

  it.each(['', '   ', '\t\n'])('returns the same array unchanged for blank text %j', (text) => {
    const todos = sample();
    const result = editTodo(todos, 1, text);
    expect(result).toBe(todos);
    expect(result).toEqual(sample());
  });

  it('returns the same array unchanged for an unknown id', () => {
    const todos = sample();
    expect(editTodo(todos, 42, 'Read book')).toBe(todos);
  });

  it('does not mutate the input array or its tasks', () => {
    const todos = sample();
    editTodo(todos, 1, 'Buy oat milk');
    expect(todos).toEqual(sample());
  });
});

describe('updateTodo', () => {
  const tasks = () => [
    { id: 1, text: 'Buy milk', done: false, priority: 'normal', due: null },
    { id: 2, text: 'Call bank', done: true, priority: 'high', due: '2026-12-01T09:00' },
  ];

  it('changes only the priority', () => {
    expect(updateTodo(tasks(), 1, { priority: 'high' })).toEqual([
      { id: 1, text: 'Buy milk', done: false, priority: 'high', due: null },
      tasks()[1],
    ]);
  });

  it.each(['2026-12-01', '2026-12-01T09:00'])('sets the due date %j', (due) => {
    expect(updateTodo(tasks(), 1, { due })[0].due).toBe(due);
  });

  it('clears the due date when given null', () => {
    expect(updateTodo(tasks(), 2, { due: null })[1].due).toBeNull();
  });

  it('updates text, priority and due together, trimming the text', () => {
    expect(updateTodo(tasks(), 1, { text: ' Buy oat milk ', priority: 'low', due: '2026-12-02' })[0]).toEqual(
      { id: 1, text: 'Buy oat milk', done: false, priority: 'low', due: '2026-12-02' },
    );
  });

  it('keeps the old text when the new text is blank but still applies the other changes', () => {
    expect(updateTodo(tasks(), 1, { text: '   ', priority: 'high' })[0]).toEqual(
      { id: 1, text: 'Buy milk', done: false, priority: 'high', due: null },
    );
  });

  it('ignores an invalid priority and an invalid due date', () => {
    const todos = tasks();
    expect(updateTodo(todos, 2, { priority: 'urgent', due: 'tomorrow' })).toBe(todos);
  });

  it('returns the same array when nothing actually changes', () => {
    const todos = tasks();
    expect(updateTodo(todos, 2, { text: 'Call bank', priority: 'high', due: '2026-12-01T09:00' })).toBe(todos);
  });

  it('returns the same array for an unknown id', () => {
    const todos = tasks();
    expect(updateTodo(todos, 42, { priority: 'low' })).toBe(todos);
  });

  it('does not mutate the input array or its tasks', () => {
    const todos = tasks();
    updateTodo(todos, 1, { text: 'Buy oat milk', priority: 'low', due: '2026-12-02' });
    expect(todos).toEqual(tasks());
  });
});

describe('isOverdue', () => {
  const task = (due, done = false) => ({ id: 1, text: 'Pay rent', done, priority: 'normal', due });
  // Months are 0-based in the Date constructor: 11 = December. Local time, like the stored due values.
  const at = (y, m, d, h, min) => new Date(y, m, d, h, min);

  it.each([
    ['a timed task one minute after its time', task('2026-12-01T09:00'), at(2026, 11, 1, 9, 1), true],
    ['a timed task one minute before its time', task('2026-12-01T09:00'), at(2026, 11, 1, 8, 59), false],
    ['a timed task at exactly its time', task('2026-12-01T09:00'), at(2026, 11, 1, 9, 0), false],
    ['a timed task on a later day', task('2026-12-01T23:30'), at(2026, 11, 2, 0, 5), true],
    ['a date-only task late on its day', task('2026-12-01'), at(2026, 11, 1, 23, 59), false],
    ['a date-only task at midnight the next day', task('2026-12-01'), at(2026, 11, 2, 0, 0), true],
    ['a date-only task the day before', task('2026-12-01'), at(2026, 10, 30, 12, 0), false],
    ['a done task long past its date', task('2026-11-01', true), at(2026, 11, 1, 12, 0), false],
    ['a task with no due date', task(null), at(2026, 11, 1, 12, 0), false],
    ['a date-only task across a year boundary', task('2026-12-31'), at(2027, 0, 1, 0, 0), true],
  ])('%s -> overdue: $3', (_label, todo, now, expected) => {
    expect(isOverdue(todo, now)).toBe(expected);
  });
});

describe('serialize / deserialize', () => {
  it('serializes tasks to JSON', () => {
    expect(serialize(sample())).toBe(
      '[{"id":1,"text":"Buy milk","done":false},{"id":2,"text":"Walk dog","done":true}]'
    );
  });

  it('deserializes a JSON array of tasks', () => {
    expect(deserialize('[{"id":1,"text":"Buy milk","done":false,"priority":"high","due":"2026-12-01"}]')).toEqual([
      { id: 1, text: 'Buy milk', done: false, priority: 'high', due: '2026-12-01' },
    ]);
  });

  it('round-trips tasks', () => {
    const todos = [
      { id: 1, text: 'Buy milk', done: false, priority: 'low', due: null },
      { id: 2, text: 'Call bank', done: true, priority: 'high', due: '2026-12-01T09:00' },
    ];
    expect(deserialize(serialize(todos))).toEqual(todos);
  });

  it.each([
    ['nothing stored (null)', null],
    ['invalid JSON', '{not json'],
    ['a JSON object', '{"id":1}'],
    ['a JSON string', '"hello"'],
    ['JSON null', 'null'],
    ['an empty string', ''],
  ])('returns an empty list for %s', (_label, raw) => {
    expect(deserialize(raw)).toEqual([]);
  });
});

describe('deserialize: older or broken saved tasks', () => {
  const loadOne = task => deserialize(JSON.stringify([task]))[0];

  it('gives a task saved before priority and due dates priority normal and no due date', () => {
    expect(loadOne({ id: 1, text: 'Buy milk', done: false })).toEqual(
      { id: 1, text: 'Buy milk', done: false, priority: 'normal', due: null },
    );
  });

  it.each(['urgent', '', 3, null])('replaces the invalid priority %j with normal', (priority) => {
    expect(loadOne({ id: 1, text: 'Buy milk', done: false, priority }).priority).toBe('normal');
  });

  it.each(['low', 'normal', 'high'])('keeps the valid priority %j', (priority) => {
    expect(loadOne({ id: 1, text: 'Buy milk', done: false, priority }).priority).toBe(priority);
  });

  it.each(['tomorrow', '2026-12-1', '2026-12-01T9:00', '2026-12-01 09:00', 20261201, ''])(
    'replaces the badly formatted due date %j with no due date',
    (due) => {
      expect(loadOne({ id: 1, text: 'Buy milk', done: false, due }).due).toBeNull();
    },
  );

  it.each(['2026-12-01', '2026-12-01T09:00'])('keeps the valid due date %j', (due) => {
    expect(loadOne({ id: 1, text: 'Buy milk', done: false, due }).due).toBe(due);
  });

  it('treats anything other than done: true as not done', () => {
    expect(loadOne({ id: 1, text: 'Buy milk', done: 'yes' }).done).toBe(false);
  });

  it('gives a task without an id a fresh id', () => {
    const [a, b] = deserialize('[{"text":"Buy milk"},{"text":"Walk dog"}]');
    expect(a.id).toBeDefined();
    expect(a.id).not.toBe(b.id);
  });

  it('drops entries that are not objects with non-empty text', () => {
    const raw = '[1, null, "Buy milk", {"text": ""}, {"text": "   "}, {"id": 3}, {"id": 2, "text": "Walk dog", "done": true}]';
    expect(deserialize(raw)).toEqual([
      { id: 2, text: 'Walk dog', done: true, priority: 'normal', due: null },
    ]);
  });
});

describe('serializeFilter / deserializeFilter', () => {
  it('round-trips a valid filter', () => {
    const filter = { status: 'overdue', priority: 'high' };
    expect(deserializeFilter(serializeFilter(filter))).toEqual(filter);
  });

  it.each([
    ['nothing stored (null)', null],
    ['invalid JSON', '{not json'],
    ['a JSON array', '["overdue","high"]'],
    ['JSON null', 'null'],
  ])('falls back to all / any for %s', (_label, raw) => {
    expect(deserializeFilter(raw)).toEqual({ status: 'all', priority: 'any' });
  });

  it('falls back to all / any for unknown values', () => {
    expect(deserializeFilter('{"status":"later","priority":"urgent"}')).toEqual({ status: 'all', priority: 'any' });
  });

  it('resets an invalid status without touching a valid priority', () => {
    expect(deserializeFilter('{"status":"later","priority":"low"}')).toEqual({ status: 'all', priority: 'low' });
  });

  it('resets an invalid priority without touching a valid status', () => {
    expect(deserializeFilter('{"status":"done","priority":"urgent"}')).toEqual({ status: 'done', priority: 'any' });
  });
});

// Shared fixture for filtering and counting; "now" is 27 Nov 2026, 10:00 local time.
const filterNow = new Date(2026, 10, 27, 10, 0);
const filterTasks = () => [
  { id: 1, text: 'Pay rent', done: false, priority: 'high', due: '2026-11-26' }, // overdue
  { id: 2, text: 'Call bank', done: false, priority: 'low', due: '2026-11-27T09:00' }, // overdue
  { id: 3, text: 'Buy milk', done: false, priority: 'high', due: null },
  { id: 4, text: 'Walk dog', done: true, priority: 'normal', due: '2026-11-01' }, // done, so never overdue
  { id: 5, text: 'Read book', done: false, priority: 'normal', due: '2026-12-05' },
];
const textsFor = filter => filterTodos(filterTasks(), filter, filterNow).map(t => t.text);

describe('filterTodos', () => {
  it.each([
    ['all', ['Pay rent', 'Call bank', 'Buy milk', 'Walk dog', 'Read book']],
    ['active', ['Pay rent', 'Call bank', 'Buy milk', 'Read book']],
    ['done', ['Walk dog']],
    ['overdue', ['Pay rent', 'Call bank']],
  ])('status %s with any priority', (status, expected) => {
    expect(textsFor({ status, priority: 'any' })).toEqual(expected);
  });

  it.each([
    ['high', ['Pay rent', 'Buy milk']],
    ['normal', ['Walk dog', 'Read book']],
    ['low', ['Call bank']],
  ])('priority %s with all statuses', (priority, expected) => {
    expect(textsFor({ status: 'all', priority })).toEqual(expected);
  });

  it('combines status and priority: overdue and high', () => {
    expect(textsFor({ status: 'overdue', priority: 'high' })).toEqual(['Pay rent']);
  });

  it('returns an empty list when nothing matches', () => {
    expect(textsFor({ status: 'done', priority: 'high' })).toEqual([]);
  });

  it('keeps the original order', () => {
    const reversed = filterTasks().reverse();
    expect(filterTodos(reversed, { status: 'active', priority: 'any' }, filterNow).map(t => t.id)).toEqual([5, 3, 2, 1]);
  });
});

describe('matchesFilter', () => {
  it('matches a task only when both status and priority match', () => {
    const [payRent] = filterTasks();
    expect(matchesFilter(payRent, { status: 'overdue', priority: 'high' }, filterNow)).toBe(true);
    expect(matchesFilter(payRent, { status: 'overdue', priority: 'low' }, filterNow)).toBe(false);
    expect(matchesFilter(payRent, { status: 'done', priority: 'high' }, filterNow)).toBe(false);
  });
});

describe('countByStatus', () => {
  // The spec's 7 tasks: 3 done, 4 not done (1 of them overdue); 2 high-priority tasks, both active and not overdue.
  const sevenTasks = () => [
    { id: 1, text: 'Walk dog', done: true, priority: 'normal', due: null },
    { id: 2, text: 'Water plants', done: true, priority: 'low', due: '2026-11-01' },
    { id: 3, text: 'Read book', done: true, priority: 'normal', due: null },
    { id: 4, text: 'Pay rent', done: false, priority: 'normal', due: '2026-11-26' }, // overdue
    { id: 5, text: 'Buy milk', done: false, priority: 'high', due: null },
    { id: 6, text: 'Call bank', done: false, priority: 'high', due: '2026-11-28' },
    { id: 7, text: 'Fix bike', done: false, priority: 'low', due: null },
  ];

  it('counts every status with any priority', () => {
    expect(countByStatus(sevenTasks(), 'any', filterNow)).toEqual({ all: 7, active: 4, done: 3, overdue: 1 });
  });

  it('counts only tasks of the selected priority', () => {
    expect(countByStatus(sevenTasks(), 'high', filterNow)).toEqual({ all: 2, active: 2, done: 0, overdue: 0 });
  });

  it('counts zero everywhere for an empty list', () => {
    expect(countByStatus([], 'any', filterNow)).toEqual({ all: 0, active: 0, done: 0, overdue: 0 });
  });
});
