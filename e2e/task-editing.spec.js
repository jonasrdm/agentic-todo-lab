import { test, expect } from '@playwright/test';

async function addTasks(page, ...texts) {
  const input = page.getByPlaceholder('What needs to be done?');
  for (const text of texts) {
    await input.fill(text);
    await input.press('Enter');
  }
}

const row = (page, text) => page.getByRole('listitem').filter({ hasText: text });
const editField = page => page.getByRole('textbox', { name: 'Edit task' });

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await addTasks(page, 'Buy milk', 'Walk dog');
});

test.describe('entering edit mode', () => {
  test('double-clicking a task shows a focused field with its text selected', async ({ page }) => {
    await row(page, 'Buy milk').getByText('Buy milk').dblclick();

    const field = editField(page);
    await expect(field).toBeFocused();
    await expect(field).toHaveValue('Buy milk');
    const selected = await field.evaluate(el => el.value.slice(el.selectionStart, el.selectionEnd));
    expect(selected).toBe('Buy milk');
  });

  test('only one task is in edit mode at a time', async ({ page }) => {
    await row(page, 'Buy milk').getByText('Buy milk').dblclick();
    await row(page, 'Walk dog').getByText('Walk dog').dblclick();

    await expect(editField(page)).toHaveCount(1);
    await expect(editField(page)).toHaveValue('Walk dog');
  });
});

test.describe('edit field layout', () => {
  test('entering edit mode does not shift the row, checkbox or remove button', async ({ page }) => {
    const item = row(page, 'Buy milk');
    const checkbox = item.getByRole('checkbox');
    const remove = item.getByRole('button', { name: 'Remove task' });
    const textFontSize = await item.locator('.text').evaluate(el => getComputedStyle(el).fontSize);
    const before = { row: await item.boundingBox(), checkbox: await checkbox.boundingBox(), remove: await remove.boundingBox() };

    await item.getByText('Buy milk').dblclick();
    const editing = page.getByRole('listitem').first();
    const after = {
      row: await editing.boundingBox(),
      checkbox: await editing.getByRole('checkbox').boundingBox(),
      remove: await editing.getByRole('button', { name: 'Remove task' }).boundingBox(),
    };

    expect(after.checkbox.x).toBeCloseTo(before.checkbox.x, 0);
    expect(after.remove.x).toBeCloseTo(before.remove.x, 0);
    expect(Math.abs(after.row.height - before.row.height)).toBeLessThanOrEqual(1);
    expect(await editField(page).evaluate(el => getComputedStyle(el).fontSize)).toBe(textFontSize);
  });
});

test.describe('saving and cancelling', () => {
  const taskTexts = page => page.locator('li .text');
  const startEditing = (page, text) => row(page, text).getByText(text).dblclick();

  test('Enter saves the trimmed text and leaves edit mode', async ({ page }) => {
    await startEditing(page, 'Buy milk');
    await editField(page).fill('  Buy oat milk ');
    await editField(page).press('Enter');

    await expect(editField(page)).toHaveCount(0);
    await expect(taskTexts(page)).toHaveText(['Buy oat milk', 'Walk dog']);
  });

  test('clicking away saves the text', async ({ page }) => {
    await startEditing(page, 'Buy milk');
    await editField(page).fill('Buy oat milk');
    await page.getByRole('heading', { name: 'To-do' }).click();

    await expect(editField(page)).toHaveCount(0);
    await expect(taskTexts(page)).toHaveText(['Buy oat milk', 'Walk dog']);
  });

  test('Escape keeps the old text and leaves edit mode', async ({ page }) => {
    await startEditing(page, 'Buy milk');
    await editField(page).fill('Buy oat milk');
    await editField(page).press('Escape');

    await expect(editField(page)).toHaveCount(0);
    await expect(taskTexts(page)).toHaveText(['Buy milk', 'Walk dog']);
  });

  test('saving blank text keeps the task and its old text', async ({ page }) => {
    await startEditing(page, 'Buy milk');
    await editField(page).fill('   ');
    await editField(page).press('Enter');

    await expect(editField(page)).toHaveCount(0);
    await expect(taskTexts(page)).toHaveText(['Buy milk', 'Walk dog']);
  });

  test('double-clicking another task saves the current edit first', async ({ page }) => {
    await startEditing(page, 'Buy milk');
    await editField(page).fill('Buy oat milk');
    await startEditing(page, 'Walk dog');

    await expect(editField(page)).toHaveValue('Walk dog');
    await expect(taskTexts(page)).toHaveText(['Buy oat milk']);
  });

  test('a done task stays done after editing', async ({ page }) => {
    await row(page, 'Walk dog').getByRole('checkbox').check();
    await startEditing(page, 'Walk dog');
    await editField(page).fill('Walk the dog');
    await editField(page).press('Enter');

    await expect(row(page, 'Walk the dog').getByRole('checkbox')).toBeChecked();
  });

  test('an edit survives a reload', async ({ page }) => {
    await startEditing(page, 'Buy milk');
    await editField(page).fill('Buy oat milk');
    await editField(page).press('Enter');
    await page.reload();

    await expect(taskTexts(page)).toHaveText(['Buy oat milk', 'Walk dog']);
  });
});
