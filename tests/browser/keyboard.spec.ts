import { expect, test } from '@playwright/test';
import { open } from './open';

test('focus is easy to see on buttons, links, tabs and questions', async ({ page }) => {
    for (const [component, role, name] of [['button', 'button', 'Save changes'], ['link', 'link', 'GitHub'], ['tabs', 'tab', 'Details'], ['accordion', 'button', 'Can I get a refund?']] as const) {
        await open(page, component);
        await page.keyboard.press('Tab');

        const element = page.locator('article').getByRole(role, { name }).first();

        await element.focus();
        await expect(element).toHaveCSS('outline-style', 'solid');
        await expect(element).toHaveCSS('outline-width', '2px');
    }
});

test('the ring of scrolling code and tables follows the rounded card', async ({ page }) => {
    for (const component of ['code-block', 'table']) {
        await open(page, component);
        await page.keyboard.press('Tab');

        const part = page.locator('article [data-scroll]').first();

        await part.focus();
        await expect(part.locator('..')).toHaveCSS('outline-style', 'solid');
    }
});

test('a dialog keeps focus inside, closes with Escape and gives focus back', async ({ page }) => {
    await open(page, 'dialog');

    const trigger = page.getByRole('button', { name: 'Invite a teammate' }).first();
    const dialog = page.getByRole('dialog', { name: 'Invite a teammate' });

    await trigger.press('Enter');
    await expect(dialog).toBeVisible();

    for (let press = 0; press < 8; press++) {
        await page.keyboard.press('Tab');
        expect(await dialog.evaluate((element) => element.contains(document.activeElement))).toBe(true);
    }

    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expect(trigger).toBeFocused();
});

test('a drawer saves with Enter', async ({ page }) => {
    await open(page, 'drawer');
    await page.getByRole('button', { name: 'Edit Acme Ltd' }).first().press('Enter');

    const name = page.getByRole('dialog', { name: 'Edit customer' }).getByLabel('Name');

    await name.fill('Acme Group');
    await name.press('Enter');
    await expect(page.getByRole('dialog')).toBeHidden();
    await expect(page.getByRole('button', { name: 'Edit Acme Group' })).toBeFocused();
});

test('a menu opens, moves and opens a submenu with the arrow keys', async ({ page }) => {
    await open(page, 'dropdown-menu');

    const trigger = page.getByRole('button', { name: 'Actions', exact: true }).first();

    await trigger.press('ArrowDown');
    await expect(page.getByRole('menuitem', { name: 'Edit' })).toBeFocused();
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowDown');
    await expect(page.getByRole('menuitem', { name: 'Move to' })).toBeFocused();
    await page.keyboard.press('ArrowRight');
    await expect(page.getByRole('menuitem', { name: 'Archive' })).toBeFocused();
    await page.keyboard.press('ArrowLeft');
    await expect(page.getByRole('menuitem', { name: 'Move to' })).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(trigger).toBeFocused();
});

test('a select picks an option with the arrow keys and Enter', async ({ page }) => {
    await open(page, 'select');

    const status = page.getByRole('combobox', { name: 'Status' }).first();

    await status.press('Enter');
    await expect(page.getByRole('option', { name: 'Open' })).toBeVisible();
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Enter');
    await expect(page.getByRole('listbox')).toBeHidden();
    await expect(status).toContainText('Waiting');
    await expect(status).toBeFocused();
});

test('the command palette searches and chooses', async ({ page }) => {
    await open(page, 'command');
    await page.locator('article').getByRole('button', { name: 'Search' }).first().press('Enter');
    await page.getByRole('dialog').getByRole('searchbox').fill('bill');
    await expect(page.getByRole('option')).toHaveCount(1);
    await page.keyboard.press('Enter');
    await expect(page.getByText('You chose New invoice.')).toBeVisible();
});

test('a date is chosen with the arrow keys', async ({ page }) => {
    await open(page, 'date-picker');
    await page.locator('article button[aria-haspopup="dialog"]').first().press('Enter');

    const calendar = page.getByRole('dialog');

    await expect(calendar.locator('[data-value="2026-12-18"]')).toBeFocused();
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowDown');
    await expect(calendar.locator('[data-value="2026-12-26"]')).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(calendar).toBeHidden();
    await expect(page.getByRole('button', { name: 'Due date, 26 Dec, 2026' })).toBeFocused();
});

test('tabs, radios and sliders move with the arrow keys', async ({ page }) => {
    await open(page, 'tabs');
    await page.getByRole('tab', { name: 'Details' }).first().press('ArrowRight');
    await expect(page.getByRole('tab', { name: 'Files' }).first()).toBeFocused();
    await expect(page.getByText('Three files were added this month.')).toBeVisible();

    await open(page, 'radio-group');
    await page.getByRole('radio', { name: 'Yearly' }).first().press('ArrowUp');
    await expect(page.getByRole('radio', { name: 'Monthly' }).first()).toBeChecked();

    await open(page, 'slider');

    const volume = page.getByRole('slider', { name: 'Volume' }).first();

    await volume.press('ArrowRight');
    await expect(volume).toHaveAttribute('aria-valuenow', '61');
    await volume.press('End');
    await expect(volume).toHaveAttribute('aria-valuenow', '100');
});

test('a switch and an accordion work with Space', async ({ page }) => {
    await open(page, 'switch');

    const emails = page.getByRole('switch', { name: 'Email notifications' }).first();

    await emails.press('Space');
    await expect(emails).not.toBeChecked();

    await open(page, 'accordion');

    const question = page.getByRole('button', { name: 'Can I add my team?' }).first();

    await question.press('Space');
    await expect(question).toHaveAttribute('aria-expanded', 'true');
});

test('a tooltip shows on focus and hides with Escape', async ({ page }) => {
    await open(page, 'tooltip');
    await page.locator('article').getByRole('button', { name: 'Copy link' }).first().focus();
    await page.keyboard.press('Tab');
    await expect(page.getByRole('tooltip', { name: 'Download PDF' })).toBeAttached();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('tooltip')).toHaveCount(0);
});

test('a confirm dialog answers no to Escape', async ({ page }) => {
    await open(page, 'confirm');
    await page.getByRole('button', { name: 'Delete invoice' }).first().press('Enter');
    await expect(page.getByRole('alertdialog')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByText('Nothing was deleted.')).toBeVisible();
});
