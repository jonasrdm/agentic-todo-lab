import { test, expect } from '@playwright/test';

const task = (id, text, extra = {}) => ({ id, text, done: false, priority: 'normal', due: null, ...extra });

async function seed(page, tasks) {
  await page.goto('/');
  await page.evaluate(t => localStorage.setItem('todo-tasks', JSON.stringify(t)), tasks);
  await page.reload();
}

const storedTasks = page => page.evaluate(() => JSON.parse(localStorage.getItem('todo-tasks')));
const clickOutside = page => page.getByRole('heading', { name: 'To-do' }).click();

const row = (page, text) => page.getByRole('listitem').filter({ hasText: text });
const startEditing = (page, text) => row(page, text).getByText(text).dblclick();
const control = {
  text: page => page.getByRole('textbox', { name: 'Edit task' }),
  priority: page => page.getByRole('combobox', { name: 'Priority', exact: true }),
  date: page => page.getByLabel('Due date', { exact: true }),
  time: page => page.getByLabel('Due time', { exact: true }),
  clear: page => page.getByRole('button', { name: 'Clear due date' }),
};

test.describe('edit mode controls', () => {
  test('open with the task\'s current priority, date and time', async ({ page }) => {
    await seed(page, [task(1, 'Call bank', { priority: 'high', due: '2026-12-01T09:00' })]);
    await startEditing(page, 'Call bank');

    await expect(control.priority(page)).toHaveValue('high');
    await expect(control.date(page)).toHaveValue('2026-12-01');
    await expect(control.time(page)).toHaveValue('09:00');
    await expect(control.clear(page)).toBeVisible();
  });

  test('show an empty time field for a date-only due date', async ({ page }) => {
    await seed(page, [task(1, 'Pay rent', { due: '2026-12-01' })]);
    await startEditing(page, 'Pay rent');

    await expect(control.date(page)).toHaveValue('2026-12-01');
    await expect(control.time(page)).toHaveValue('');
  });

  test('show no time field when the task has no due date', async ({ page }) => {
    await seed(page, [task(1, 'Buy milk')]);
    await startEditing(page, 'Buy milk');

    await expect(control.priority(page)).toHaveValue('normal');
    await expect(control.date(page)).toHaveValue('');
    await expect(control.time(page)).toHaveCount(0);
  });
});

test('on a desktop-width screen, the edit row fits on one line with a readable text field', async ({ page }) => {
  await seed(page, [task(1, 'Call bank about the mortgage renewal', { due: '2026-12-01T09:00' })]);
  await startEditing(page, 'Call bank about the mortgage renewal');

  const field = await control.text(page).boundingBox();
  const editRow = await page.locator('.edit-row').boundingBox();
  expect(field.width).toBeGreaterThanOrEqual(150);
  expect(editRow.height).toBeLessThan(field.height * 1.5); // one line, not wrapped
});

test.describe('editing priority and due date', () => {
  test('Tab from the text field to the priority control keeps edit mode open', async ({ page }) => {
    await seed(page, [task(1, 'Buy milk')]);
    await startEditing(page, 'Buy milk');
    await control.text(page).press('Tab');

    await expect(control.priority(page)).toBeFocused();
    await expect(control.text(page)).toBeVisible();
  });

  test('clicking outside saves the chosen priority, date and time', async ({ page }) => {
    await seed(page, [task(1, 'Call bank')]);
    await startEditing(page, 'Call bank');
    await control.priority(page).selectOption('high');
    await control.date(page).fill('2026-12-01');
    await control.time(page).fill('09:00');
    await clickOutside(page);

    await expect(control.text(page)).toHaveCount(0);
    expect(await storedTasks(page)).toEqual([task(1, 'Call bank', { priority: 'high', due: '2026-12-01T09:00' })]);
  });

  test('Escape in the date field cancels and keeps the old priority and due date', async ({ page }) => {
    const original = task(1, 'Call bank', { priority: 'low', due: '2026-12-01T09:00' });
    await seed(page, [original]);
    await startEditing(page, 'Call bank');
    await control.priority(page).selectOption('high');
    await control.date(page).fill('2026-12-24');
    await control.date(page).press('Escape');

    await expect(control.text(page)).toHaveCount(0);
    expect(await storedTasks(page)).toEqual([original]);
  });

  test('Enter in the date field saves a date-only due date', async ({ page }) => {
    await seed(page, [task(1, 'Pay rent')]);
    await startEditing(page, 'Pay rent');
    await control.date(page).fill('2026-12-01');
    await control.date(page).press('Enter');

    await expect(control.text(page)).toHaveCount(0);
    expect(await storedTasks(page)).toEqual([task(1, 'Pay rent', { due: '2026-12-01' })]);
  });

  test('the clear control removes the date and time, and saving stores no due date', async ({ page }) => {
    await seed(page, [task(1, 'Call bank', { due: '2026-12-01T09:00' })]);
    await startEditing(page, 'Call bank');
    await control.clear(page).click();

    await expect(control.date(page)).toHaveValue('');
    await expect(control.time(page)).toHaveCount(0);
    await clickOutside(page);
    expect(await storedTasks(page)).toEqual([task(1, 'Call bank')]);
  });

  test('emptying the date field also clears the time', async ({ page }) => {
    await seed(page, [task(1, 'Call bank', { due: '2026-12-01T09:00' })]);
    await startEditing(page, 'Call bank');
    await control.date(page).fill('');
    await control.date(page).fill('2026-12-24');

    await expect(control.time(page)).toHaveValue('');
  });

  test('blank text with a new priority keeps the old text and saves the priority', async ({ page }) => {
    await seed(page, [task(1, 'Buy milk')]);
    await startEditing(page, 'Buy milk');
    await control.text(page).fill('   ');
    await control.priority(page).selectOption('high');
    await clickOutside(page);

    expect(await storedTasks(page)).toEqual([task(1, 'Buy milk', { priority: 'high' })]);
    await expect(page.locator('li .text')).toHaveText(['Buy milk']);
  });

  test('a saved priority and due date survive a reload', async ({ page }) => {
    await seed(page, [task(1, 'Call bank')]);
    await startEditing(page, 'Call bank');
    await control.priority(page).selectOption('low');
    await control.date(page).fill('2026-12-01');
    await control.date(page).press('Enter');
    await page.reload();
    await startEditing(page, 'Call bank');

    await expect(control.priority(page)).toHaveValue('low');
    await expect(control.date(page)).toHaveValue('2026-12-01');
  });
});

test.describe('row badges', () => {
  // Fixed local "now" for every badge test: 27 Nov 2026, 10:00.
  test.beforeEach(async ({ page }) => {
    await page.clock.install({ time: new Date(2026, 10, 27, 10, 0) });
  });

  const priorityBadge = (page, text) => row(page, text).locator('.priority-badge');

  test('each row shows its priority', async ({ page }) => {
    await seed(page, [
      task(1, 'Buy milk', { priority: 'low' }),
      task(2, 'Walk dog'),
      task(3, 'Call bank', { priority: 'high' }),
    ]);

    await expect(priorityBadge(page, 'Buy milk')).toHaveText('low');
    await expect(priorityBadge(page, 'Walk dog')).toHaveText('normal');
    await expect(priorityBadge(page, 'Call bank')).toHaveText('high');
  });

  const dueBadge = (page, text) => row(page, text).locator('.due-badge');

  for (const [label, due, expected] of [
    ['a date-only due date', '2026-12-01', 'Dec 1'],
    ['a due date with a time', '2026-12-01T09:00', 'Dec 1, 09:00'],
    ['a due date in another year', '2027-01-05', 'Jan 5, 2027'],
  ]) {
    test(`shows ${label} as "${expected}"`, async ({ page }) => {
      await seed(page, [task(1, 'Pay rent', { due })]);
      await expect(dueBadge(page, 'Pay rent')).toHaveText(expected);
    });
  }

  test('shows no due badge when the task has no due date', async ({ page }) => {
    await seed(page, [task(1, 'Buy milk')]);
    await expect(dueBadge(page, 'Buy milk')).toHaveCount(0);
  });

  test('highlights the due badge only while the task is overdue', async ({ page }) => {
    await seed(page, [
      task(1, 'Pay rent', { due: '2026-11-26' }),
      task(2, 'Call bank', { due: '2026-11-27' }),
      task(3, 'Walk dog', { due: '2026-11-01', done: true }),
    ]);

    await expect(dueBadge(page, 'Pay rent')).toHaveClass(/overdue/);
    await expect(dueBadge(page, 'Call bank')).not.toHaveClass(/overdue/);
    await expect(dueBadge(page, 'Walk dog')).not.toHaveClass(/overdue/);
  });

  test('turns overdue within about a minute of the due time passing, without a reload', async ({ page }) => {
    await seed(page, [task(1, 'Call bank', { due: '2026-11-27T10:00' })]);
    await expect(dueBadge(page, 'Call bank')).not.toHaveClass(/overdue/);

    await page.clock.runFor(60_000);

    await expect(dueBadge(page, 'Call bank')).toHaveClass(/overdue/);
  });

  test('an overdue badge is visibly different from one that is not overdue', async ({ page }) => {
    await seed(page, [task(1, 'Pay rent', { due: '2026-11-26' }), task(2, 'Call bank', { due: '2026-11-28' })]);
    const color = text => dueBadge(page, text).evaluate(el => getComputedStyle(el).color);

    expect(await color('Pay rent')).not.toBe(await color('Call bank'));
  });
});

test('a task saved before this change loads as normal with no due date and is saved in the new shape', async ({ page }) => {
  await seed(page, [{ id: 1, text: 'Buy milk', done: false }]);

  await expect(row(page, 'Buy milk').locator('.priority-badge')).toHaveText('normal');
  await expect(row(page, 'Buy milk').locator('.due-badge')).toHaveCount(0);

  await row(page, 'Buy milk').getByRole('checkbox').check();
  expect(await storedTasks(page)).toEqual([{ id: 1, text: 'Buy milk', done: true, priority: 'normal', due: null }]);
});
