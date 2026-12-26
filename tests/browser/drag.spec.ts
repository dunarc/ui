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

test('a signature is drawn, rewound and typed', async ({ page }) => {
    await open(page, 'signature-pad');

    const pad = page.locator('.x-signature-pad').first();

    await pad.scrollIntoViewIfNeeded();

    const box = (await pad.boundingBox())!;

    await page.mouse.move(box.x + 60, box.y + 80);
    await page.mouse.down();
    await page.mouse.move(box.x + 120, box.y + 30, { steps: 8 });
    await page.mouse.move(box.x + 200, box.y + 90, { steps: 8 });
    await page.mouse.up();

    await expect(pad.locator('svg path[fill^="#"]')).toHaveCount(1);
    await expect(pad.getByRole('status')).toHaveText('Signed');
    await pad.getByRole('button', { name: 'Clear' }).click();
    await expect(pad.getByRole('status')).toHaveText('Not signed yet');

    await page.getByRole('button', { name: 'Type', exact: true }).first().click();
    await expect(pad.getByRole('textbox', { name: 'Your name' })).toHaveValue('Amara Okafor');
    await expect(pad.getByRole('status')).toHaveText('Signed');
});

test('a slider confirms at the end, and goes back when it is let go early', async ({ page }) => {
    await open(page, 'slide-confirm');

    const slider = page.locator('.x-slide-confirm').first();

    await slider.scrollIntoViewIfNeeded();

    const handle = slider.getByRole('button');
    const box = (await handle.boundingBox())!;
    const slide = async (distance: number) => {
        await page.mouse.move(box.x + 20, box.y + 20);
        await page.mouse.down();
        await page.mouse.move(box.x + 20 + distance, box.y + 20, { steps: 10 });
        await page.mouse.up();
    };

    const track = (await slider.boundingBox())!;
    const travel = track.width - box.width - 8;

    // Nearly there is not there.
    await slide(travel - 12);
    await expect(handle).toHaveAccessibleName('Slide to pay ₦48,500');
    await expect.poll(async () => (await handle.boundingBox())!.x).toBe(box.x);

    await slide(travel + 10);
    await expect(slider.getByRole('status')).toHaveText('Paying');
    await expect(slider.getByRole('status')).toHaveText('Paid');

    await page.getByRole('button', { name: 'Start again' }).first().click();
    await expect(handle).toHaveAccessibleName('Slide to pay ₦48,500');
});

test('the line between two pictures is dragged, and follows the mouse when asked', async ({ page }) => {
    await open(page, 'image-compare');

    const dragged = page.locator('.x-image-compare').first();
    const line = dragged.getByRole('slider');

    await dragged.scrollIntoViewIfNeeded();

    const box = (await dragged.boundingBox())!;

    await page.mouse.move(box.x + box.width / 2, box.y + 60);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width * 0.2, box.y + 60, { steps: 8 });
    await page.mouse.up();
    await expect(line).toHaveAttribute('aria-valuenow', '20');

    const following = page.locator('.x-image-compare').nth(2);

    await following.scrollIntoViewIfNeeded();

    const place = (await following.boundingBox())!;

    await page.mouse.move(place.x + place.width * 0.8, place.y + 60, { steps: 4 });
    await expect(following.getByRole('slider')).toHaveAttribute('aria-valuenow', '80');
});

test('steps play by themselves, wait under the pointer and end', async ({ page }) => {
    await open(page, 'step-player');

    const player = page.locator('.x-step-player').first();
    const dots = player.getByRole('slider');

    await player.getByRole('button', { name: 'Play' }).click();
    await expect(dots).toHaveAttribute('aria-valuetext', 'Step 2: Living room', { timeout: 6000 });

    await player.locator('img').hover();
    await page.waitForTimeout(3500);
    await expect(dots).toHaveAttribute('aria-valuetext', 'Step 2: Living room');

    const box = (await dots.boundingBox())!;

    await dots.click({ position: { x: box.width - 14, y: box.height / 2 } });
    await expect(dots).toHaveAttribute('aria-valuetext', 'Step 5: Garden');
    await expect(player.getByRole('button', { name: 'Play again' })).toBeVisible({ timeout: 6000 });
});
