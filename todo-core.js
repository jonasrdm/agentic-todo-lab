// Pure to-do list logic. Every function returns a new array and never mutates its input.

const defaultId = () => Date.now() + Math.random();

export function addTodo(todos, text, makeId = defaultId) {
  const trimmed = text.trim();
  if (!trimmed) return todos;
  return [...todos, { id: makeId(), text: trimmed, done: false }];
}

export function toggleTodo(todos, id) {
  return todos.map(t => (t.id === id ? { ...t, done: !t.done } : t));
}

export function removeTodo(todos, id) {
  return todos.filter(t => t.id !== id);
}

export function editTodo(todos, id, text) {
  const trimmed = text.trim();
  if (!trimmed || !todos.some(t => t.id === id)) return todos;
  return todos.map(t => (t.id === id ? { ...t, text: trimmed } : t));
}

export function serialize(todos) {
  return JSON.stringify(todos);
}

export function deserialize(raw) {
  try {
    const data = JSON.parse(raw);
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}
