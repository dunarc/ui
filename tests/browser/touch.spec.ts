import { expect, test, type Locator } from '@playwright/test';
import { open } from './open';

/** Nothing is cut off by the edge of the screen. */
async function expectOnScreen(element: Locator): Promise<void> {
    await expect(element).toBeInViewport({ ratio: 0.99 });
}

test.use({ viewport: { width: 320, height: 640 } });

test('a dialog, a drawer and a bottom sheet fit a small phone and close', async ({ page }) => {
    await open(page, 'dialog');
    await page.getByRole('button', { name: 'Invite a teammate' }).first().tap();
    await expectOnScreen(page.getByRole('dialog'));
    await page.getByRole('button', { name: 'Send invite' }).tap();
    await expect(page.getByRole('dialog')).toBeHidden();

    await open(page, 'drawer');
    await page.getByRole('button', { name: 'Edit Acme Ltd' }).first().tap();
    await expectOnScreen(page.getByRole('dialog').getByRole('button', { name: 'Save' }));
    await page.getByRole('dialog').getByRole('button', { name: 'Cancel' }).tap();
    await expect(page.getByRole('dialog')).toBeHidden();

    await open(page, 'bottom-sheet');
    await page.getByRole('button', { name: 'Share', exact: true }).first().tap();
    await expectOnScreen(page.getByRole('button', { name: 'Copy link' }));
    await page.getByRole('button', { name: 'Copy link' }).tap();
    await expect(page.getByRole('dialog')).toBeHidden();
});

test('a menu, a select and a calendar fit a small phone and choose', async ({ page }) => {
    await open(page, 'dropdown-menu');
    await page.getByRole('button', { name: 'Actions', exact: true }).first().tap();
    await expectOnScreen(page.getByRole('menu'));
    await page.getByRole('menuitem', { name: 'Duplicate' }).tap();
    await expect(page.getByRole('menu')).toBeHidden();

    await open(page, 'select');

    const status = page.getByRole('combobox', { name: 'Status' }).first();

    await status.tap();
    await expectOnScreen(page.getByRole('listbox'));
    await page.getByRole('option', { name: 'Closed' }).tap();
    await expect(status).toContainText('Closed');

    await open(page, 'date-picker');
    await page.locator('article button[aria-haspopup="dialog"]').first().tap();
    await expectOnScreen(page.getByRole('dialog'));
    await page.locator('[data-value="2026-12-24"]').tap();
    await expect(page.getByRole('button', { name: 'Due date, 24 Dec, 2026' })).toBeVisible();
});

test('the website menu opens a page', async ({ page }) => {
    await open(page, 'button');
    await page.getByRole('button', { name: /menu/i }).first().tap();
    await page.getByRole('dialog').getByRole('link', { name: 'Docs' }).tap();
    await expect(page).toHaveURL(/\/docs$/);
    await expect(page.getByRole('heading', { level: 1, name: 'Get started' })).toBeVisible();
    await expect(page.getByRole('dialog')).toBeHidden();
});

test('the emoji picker lies at the bottom of a phone', async ({ page }) => {
    await page.goto('/components/emoji-picker', { waitUntil: 'networkidle' });
    await page.getByRole('button', { name: 'Add an emoji' }).tap();

    const picker = page.getByRole('dialog', { name: 'Pick an emoji' });

    await expect(picker.getByRole('button', { name: 'Grinning face', exact: true })).toBeVisible();
    await expect(picker.getByRole('searchbox')).not.toBeFocused();
    await expect.poll(async () => {
        const box = (await picker.boundingBox())!;

        return [box.x, Math.round(box.y + box.height), Math.round(box.width)];
    }).toEqual([0, page.viewportSize()!.height, page.viewportSize()!.width]);

    await picker.getByRole('button', { name: 'Grinning face', exact: true }).tap();
    await expect(page.getByLabel('Message')).toHaveValue(/😀/);
    await expect(picker).toBeVisible();
});

test('an artifact covers the chat on a phone, and the chats wait in a drawer', async ({ page }) => {
    await open(page, 'chat-artifact');

    const panel = page.locator('.x-chat-artifact').first();

    await panel.scrollIntoViewIfNeeded();
    await panel.getByRole('button', { name: 'Back to the chat' }).tap();
    await page.locator('.x-chat-artifact-card').first().tap();
    await expect(panel.getByText('1 of 3')).toBeVisible();
    await expect(panel.getByRole('button', { name: 'Back to the chat' })).toBeVisible();

    await open(page, 'chat-history');
    await page.getByRole('button', { name: 'Show chats' }).tap();

    const drawer = page.getByRole('dialog', { name: 'Chats' });

    await expect(drawer.getByRole('button', { name: 'New chat' })).toBeVisible();
    await drawer.getByRole('button', { name: 'Names for a delivery service' }).first().tap();
    await expect(drawer).toBeHidden();
    await expect(page.getByRole('heading', { name: 'Names for a delivery service' })).toBeVisible();
});
