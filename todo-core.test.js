import { describe, it, expect } from 'vitest';
import { addTodo, toggleTodo, removeTodo, serialize, deserialize } from './todo-core.js';

const sample = () => [
  { id: 1, text: 'Buy milk', done: false },
  { id: 2, text: 'Walk dog', done: true },
];

describe('addTodo', () => {
  it('appends a new, not-done task with the given id', () => {
    const result = addTodo(sample(), 'Read book', () => 3);
    expect(result).toEqual([
      { id: 1, text: 'Buy milk', done: false },
      { id: 2, text: 'Walk dog', done: true },
      { id: 3, text: 'Read book', done: false },
    ]);
  });

  it('trims surrounding whitespace from the text', () => {
    const result = addTodo([], '   Read book  ', () => 7);
    expect(result).toEqual([{ id: 7, text: 'Read book', done: false }]);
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

describe('serialize / deserialize', () => {
  it('serializes tasks to JSON', () => {
    expect(serialize(sample())).toBe(
      '[{"id":1,"text":"Buy milk","done":false},{"id":2,"text":"Walk dog","done":true}]'
    );
  });

  it('deserializes a JSON array of tasks', () => {
    expect(deserialize('[{"id":1,"text":"Buy milk","done":false}]')).toEqual([
      { id: 1, text: 'Buy milk', done: false },
    ]);
  });

  it('round-trips tasks', () => {
    expect(deserialize(serialize(sample()))).toEqual(sample());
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
