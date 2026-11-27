import { test, expect } from '@playwright/test';

const task = (id, text, extra = {}) => ({ id, text, done: false, priority: 'normal', due: null, ...extra });

async function seed(page, tasks, filter) {
  await page.goto('/');
  await page.evaluate(([t, f]) => {
    localStorage.clear();
    localStorage.setItem('todo-tasks', JSON.stringify(t));
    if (f !== undefined) localStorage.setItem('todo-filter', f);
  }, [tasks, filter]);
  await page.reload();
}

// Substring match, so a tab is still found once it shows a count ("Overdue 1").
const statusTab = (page, name) => page.getByRole('group', { name: 'Filter by status' }).getByRole('button', { name });
const priorityFilter = page => page.getByRole('combobox', { name: 'Filter by priority' });

async function expectSelectedStatus(page, selected) {
  for (const name of ['All', 'Active', 'Done', 'Overdue']) {
    await expect(statusTab(page, name)).toHaveAttribute('aria-pressed', String(name === selected));
  }
}

test.describe('filter controls', () => {
  test('start on All and any priority', async ({ page }) => {
    await seed(page, [task(1, 'Buy milk')]);

    await expectSelectedStatus(page, 'All');
    await expect(priorityFilter(page)).toHaveValue('any');
  });

  test('selecting a status tab and a priority updates the selection', async ({ page }) => {
    await seed(page, [task(1, 'Buy milk')]);
    await statusTab(page, 'Overdue').click();
    await priorityFilter(page).selectOption('high');

    await expectSelectedStatus(page, 'Overdue');
    await expect(priorityFilter(page)).toHaveValue('high');
  });

  test('the selection is still there after a reload', async ({ page }) => {
    await seed(page, [task(1, 'Buy milk')]);
    await statusTab(page, 'Done').click();
    await priorityFilter(page).selectOption('low');
    await page.reload();

    await expectSelectedStatus(page, 'Done');
    await expect(priorityFilter(page)).toHaveValue('low');
  });

  test('an invalid saved filter falls back to All and any', async ({ page }) => {
    await seed(page, [task(1, 'Buy milk')], '{"status":"later","priority":"urgent"}');

    await expectSelectedStatus(page, 'All');
    await expect(priorityFilter(page)).toHaveValue('any');
  });
});

test.describe('filtered list and counts', () => {
  // Fixed local "now": 27 Nov 2026, 10:00.
  test.beforeEach(async ({ page }) => {
    await page.clock.install({ time: new Date(2026, 10, 27, 10, 0) });
  });

  const shownTexts = page => page.locator('li .text');

  test('shows only the tasks matching both the status and the priority', async ({ page }) => {
    await seed(page, [
      task(1, 'Pay rent', { priority: 'high', due: '2026-11-26' }),
      task(2, 'Call bank', { priority: 'low', due: '2026-11-26' }),
      task(3, 'Buy milk', { priority: 'high' }),
      task(4, 'Walk dog', { done: true }),
    ]);

    await statusTab(page, 'Overdue').click();
    await priorityFilter(page).selectOption('high');
    await expect(shownTexts(page)).toHaveText(['Pay rent']);

    await statusTab(page, 'Active').click();
    await expect(shownTexts(page)).toHaveText(['Pay rent', 'Buy milk']);

    await statusTab(page, 'Done').click();
    await priorityFilter(page).selectOption('any');
    await expect(shownTexts(page)).toHaveText(['Walk dog']);
  });

  // The spec's 7 tasks: 3 done, 4 not done (1 of them overdue); 2 high-priority tasks, both active and not overdue.
  const sevenTasks = [
    task(1, 'Walk dog', { done: true }),
    task(2, 'Water plants', { done: true, priority: 'low', due: '2026-11-01' }),
    task(3, 'Read book', { done: true }),
    task(4, 'Pay rent', { due: '2026-11-26' }),
    task(5, 'Buy milk', { priority: 'high' }),
    task(6, 'Call bank', { priority: 'high', due: '2026-11-28' }),
    task(7, 'Fix bike', { priority: 'low' }),
  ];

  async function expectCounts(page, counts) {
    for (const [name, count] of Object.entries(counts)) {
      await expect(statusTab(page, name).locator('.count')).toHaveText(String(count));
    }
  }

  test('each status tab shows its count, following the priority filter', async ({ page }) => {
    await seed(page, sevenTasks);
    await expectCounts(page, { All: 7, Active: 4, Done: 3, Overdue: 1 });

    await priorityFilter(page).selectOption('high');
    await expectCounts(page, { All: 2, Active: 2, Done: 0, Overdue: 0 });
  });

  test('the Overdue count goes up within about a minute when a due time passes', async ({ page }) => {
    await seed(page, [task(1, 'Call bank', { due: '2026-11-27T10:00' })]);
    await expectCounts(page, { Overdue: 0 });

    await page.clock.runFor(60_000);

    await expectCounts(page, { Overdue: 1 });
  });

  test('the footer counts all tasks, whatever the filters', async ({ page }) => {
    await seed(page, sevenTasks);
    await statusTab(page, 'Done').click();
    await priorityFilter(page).selectOption('high');

    await expect(page.locator('.footer')).toHaveText('4 of 7 remaining');
  });

  test('a task whose priority is lowered under the high filter drops out after saving', async ({ page }) => {
    await seed(page, [task(1, 'Call bank', { priority: 'high' }), task(2, 'Buy milk', { priority: 'high' })]);
    await priorityFilter(page).selectOption('high');

    await page.getByText('Call bank').dblclick();
    await page.getByRole('combobox', { name: 'Priority', exact: true }).selectOption('low');
    await expect(page.getByRole('textbox', { name: 'Edit task' })).toBeVisible(); // still shown while editing
    await page.getByRole('textbox', { name: 'Edit task' }).press('Enter');
    await expect(page.getByRole('textbox', { name: 'Edit task' })).toHaveCount(0);

    await expect(shownTexts(page)).toHaveText(['Buy milk']);
    await expectCounts(page, { All: 1 });
  });

  test('says "No matching tasks." when tasks exist but none match', async ({ page }) => {
    await seed(page, [task(1, 'Buy milk')]);
    await statusTab(page, 'Overdue').click();

    await expect(page.locator('.empty')).toHaveText('No matching tasks.');
  });

  test('still says "No tasks yet." when there are no tasks at all', async ({ page }) => {
    await seed(page, []);
    await statusTab(page, 'Overdue').click();

    await expect(page.locator('.empty')).toHaveText('No tasks yet.');
  });
});
