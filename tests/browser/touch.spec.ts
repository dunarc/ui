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
