import { expect, test } from '@playwright/test';
import { open } from './open';

test('a kanban card is dragged to another column with the mouse', async ({ page }) => {
    await open(page, 'kanban');

    const board = page.locator('.x-kanban').first();

    await board.scrollIntoViewIfNeeded();

    const from = (await board.locator('[data-kanban-card="HAL-148"]').boundingBox())!;
    const to = (await board.locator('[data-kanban-card="HAL-137"]').boundingBox())!;

    await page.mouse.move(from.x + 40, from.y + 20);
    await page.mouse.down();
    await page.mouse.move(to.x + 40, to.y + 10, { steps: 12 });
    await expect(board.locator('[data-kanban-column]').nth(2)).toHaveAttribute('data-target');
    await page.mouse.up();

    await expect(board.getByRole('status')).toHaveText('Onboarding checklist for new teams dropped in In review, place 1 of 3.');
    await expect(board.locator('[data-kanban-column]').nth(2).locator('[data-kanban-card]').first()).toHaveAttribute('data-kanban-card', 'HAL-148');
});

test('a full kanban column refuses a dragged card', async ({ page }) => {
    await open(page, 'kanban');

    const board = page.locator('.x-kanban').nth(1);

    await board.scrollIntoViewIfNeeded();

    const from = (await board.locator('[data-kanban-card="1"]').boundingBox())!;
    const to = (await board.locator('[data-kanban-card="3"]').boundingBox())!;

    await page.mouse.move(from.x + 40, from.y + 20);
    await page.mouse.down();
    await page.mouse.move(to.x + 40, to.y + 10, { steps: 12 });
    await expect(board.locator('[data-kanban-column]').nth(1)).toHaveAttribute('data-refused');
    await page.mouse.up();

    await expect(board.locator('[data-kanban-column]').nth(1).locator('[data-kanban-card]')).toHaveCount(2);
    await expect(board.locator('[data-kanban-column]').first().locator('[data-kanban-card]')).toHaveCount(2);
});
