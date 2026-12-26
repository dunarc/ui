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

test('a kanban card moves to another column with Space and the arrow keys', async ({ page }) => {
    await open(page, 'kanban');

    const board = page.locator('.x-kanban').first();
    const card = board.locator('[data-kanban-card="HAL-151"]');

    await card.focus();
    await page.keyboard.press('Space');
    await page.keyboard.press('ArrowRight');
    await expect(card).toBeFocused();
    await page.keyboard.press('Space');
    await expect(board.getByRole('status')).toHaveText('Write the pricing page FAQ dropped in In progress, place 2 of 4.');
    await expect(board.locator('[data-kanban-column]').nth(1).locator('[data-kanban-card]')).toHaveCount(4);
    await expect(card).toBeFocused();
});

test('the selection bar moves with the arrow keys and Escape gives focus back', async ({ page }) => {
    await open(page, 'selection-bar');

    const row = page.getByRole('checkbox', { name: 'Select Q1 hiring plan' });
    const bar = page.getByRole('toolbar', { name: 'Selected projects' });

    await row.focus();
    await page.keyboard.press('Tab');
    await expect(bar.getByRole('button', { name: 'Status' })).toBeFocused();
    await page.keyboard.press('ArrowRight');
    await expect(bar.getByRole('button', { name: 'Owner' })).toBeFocused();
    await page.keyboard.press('End');
    await expect(bar.getByRole('button', { name: 'Clear the selection' })).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(bar).toBeHidden();
    await expect(row).toBeFocused();
});

test('the save bar saves on the shortcut, waits on an error and gives focus back after Discard', async ({ page }) => {
    await open(page, 'save-bar');

    const demo = page.getByRole('tabpanel', { name: 'Preview' }).first();
    const name = demo.getByRole('textbox', { name: 'Name' });
    const bar = page.getByRole('region', { name: 'Unsaved changes' });

    await name.fill('Brand refresh 2027');
    await expect(bar).toContainText('Name.');
    // The start moves a month on, past the due date, then back.
    const start = demo.getByRole('button', { name: /^Start date/ });
    await start.press('Enter');
    await expect(page.getByRole('dialog').locator('[data-value="2027-01-05"]')).toBeFocused();
    await page.keyboard.press('PageDown');
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Enter');
    await expect(start).toHaveAccessibleName(/19 Feb, 2027/);
    await expect(bar.getByRole('button', { name: /Save changes/ })).toBeDisabled();
    await expect(bar).toContainText('Fix 1 error to save.');

    await start.press('Enter');
    await expect(page.getByRole('dialog').locator('[data-value="2027-02-19"]')).toBeFocused();
    await page.keyboard.press('PageUp');
    await page.keyboard.press('Enter');
    await expect(start).toHaveAccessibleName(/19 Jan, 2027/);
    await name.focus();
    await page.keyboard.press('ControlOrMeta+s');
    await expect(bar).toContainText('Changes saved');
    await expect(bar).toBeHidden();
    await expect(name).toBeFocused();

    await name.fill('Something else');
    await bar.getByRole('button', { name: 'Discard' }).focus();
    await page.keyboard.press('Enter');
    await expect(bar).toBeHidden();
    await expect(name).toHaveValue('Brand refresh 2027');
    await expect(name).toBeFocused();
});

test('filter chips add a filter, tick its options and remove it by keyboard', async ({ page }) => {
    await open(page, 'filter-chips');

    const demo = page.getByRole('tabpanel', { name: 'Preview' }).first();
    const count = demo.getByText(/of 9 projects/);
    await expect(count).toHaveText('7 of 9 projects');

    await demo.getByRole('button', { name: 'Filter', exact: true }).press('Enter');
    await expect(page.getByRole('option', { name: 'Owner' })).toBeFocused();
    await page.keyboard.press('Enter');

    // The new filter opens its own menu, and stays open while options are ticked.
    await expect(page.getByRole('option', { name: /Ada Okafor/ })).toBeFocused();
    await page.keyboard.press('Space');
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Space');
    await page.keyboard.press('Escape');

    const owner = demo.getByRole('button', { name: 'Owner is any of Ada Okafor, Kelechi Obi. Change' });
    await expect(owner).toBeFocused();
    await expect(count).toHaveText('4 of 9 projects');

    await demo.getByRole('button', { name: 'Remove the status filter' }).press('Enter');
    await expect(owner).toBeFocused();
    await expect(count).toHaveText('4 of 9 projects');

    await demo.getByRole('button', { name: 'Remove the owner filter' }).press('Enter');
    await expect(demo.getByRole('button', { name: 'Filter', exact: true })).toBeFocused();
    await expect(count).toHaveText('9 of 9 projects');
});

test('the comment box mentions someone and posts to the activity feed by keyboard', async ({ page }) => {
    await open(page, 'activity-feed');

    const demo = page.getByRole('tabpanel', { name: 'Preview' }).first();
    const field = demo.getByRole('textbox', { name: 'Comment' });
    await field.focus();
    await page.keyboard.type('Over to @gr');

    // Focus stays in the text while the arrow keys move through the list.
    const grace = page.getByRole('option', { name: /Grace Nwosu/ });
    await expect(grace).toHaveAttribute('aria-selected', 'true');
    await expect(field).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(field).toHaveValue('Over to @Grace Nwosu ');

    await page.keyboard.type('please check.');
    await page.keyboard.press('ControlOrMeta+Enter');

    const first = demo.getByRole('listitem').first();
    await expect(first).toContainText('Ada Okafor commented Just now');
    await expect(first.locator('.x-mention')).toHaveText('@Grace Nwosu');
    await expect(field).toHaveValue('');
});

test('the plan switch moves with the arrow keys and the cards follow it', async ({ page }) => {
    await open(page, 'pricing');

    const demo = page.getByRole('tabpanel', { name: 'Preview' }).first();
    const pro = demo.getByRole('region', { name: 'Pro' });
    await expect(pro.getByRole('button')).toHaveText('Your plan');
    await expect(pro.getByRole('button')).toBeDisabled();

    await demo.getByRole('radio', { name: /Yearly/ }).focus();
    await page.keyboard.press('ArrowLeft');
    await expect(demo.getByRole('radio', { name: 'Monthly' })).toBeFocused();
    await expect(demo.getByRole('radio', { name: 'Monthly' })).toHaveAttribute('aria-checked', 'true');

    await expect(pro).toContainText('$29 per seat a month');
    await pro.getByRole('button', { name: 'Switch to monthly' }).press('Enter');
    await expect(demo.getByRole('status')).toHaveText('Next comes checkout for Pro, paid monthly.');
});

test('the settings dialog moves between sections by keyboard and holds unsaved changes', async ({ page }) => {
    await open(page, 'settings-dialog');

    const demo = page.getByRole('tabpanel', { name: 'Preview' }).first();
    await demo.getByRole('button', { name: 'Open settings' }).press('Enter');
    const dialog = page.getByRole('dialog', { name: 'Settings' });
    const menu = dialog.getByRole('navigation', { name: 'Settings' });
    await expect(menu.getByRole('link', { name: 'Profile' })).toBeFocused();

    await page.keyboard.press('ArrowDown');
    await expect(menu.getByRole('link', { name: 'Security' })).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(dialog.getByRole('region', { name: 'Security' })).toBeVisible();
    await expect(menu.getByRole('link', { name: 'Security' })).toHaveAttribute('aria-current', 'page');

    await dialog.getByRole('searchbox', { name: 'Search settings' }).fill('theme');
    await page.keyboard.press('Enter');
    await expect(dialog.getByRole('region', { name: 'Appearance' })).toBeVisible();
    await dialog.getByRole('searchbox', { name: 'Search settings' }).press('Escape');
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole('searchbox', { name: 'Search settings' })).toHaveValue('');

    await menu.getByRole('link', { name: 'Profile' }).press('Enter');
    await dialog.getByLabel('Job title').fill('Founder and designer');
    await page.keyboard.press('Escape');
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole('region', { name: 'Unsaved changes' })).toBeVisible();

    await page.keyboard.press('ControlOrMeta+s');
    await expect(dialog.getByRole('status').filter({ hasText: 'Changes saved' })).toBeAttached();
    await expect(dialog.getByText('Saved to your account')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
});

test('questions are answered with the keyboard', async ({ page }) => {
    await open(page, 'chat-question');

    const card = page.locator('.x-chat-question').first();

    await card.getByRole('radio', { name: 'App store listing' }).focus();
    await page.keyboard.press('ArrowDown');
    await expect(card.getByRole('radio', { name: 'Launch week' })).toBeChecked();
    await page.keyboard.press('4');
    await expect(card.getByRole('textbox')).toBeFocused();
    await page.keyboard.type('Press kit');
    await page.keyboard.press('Enter');

    await expect(card.getByText('2 of 2')).toBeVisible();
    await page.keyboard.press('1');
    await page.keyboard.press('3');
    await card.getByRole('button', { name: 'Send' }).press('Enter');

    await expect(card.locator('dd')).toHaveText(['Press kit', 'Email newsletter, Blog post']);
    await expect(card).toBeFocused();
});

test('a slider confirms with two presses', async ({ page }) => {
    await open(page, 'slide-confirm');

    const handle = page.locator('.x-slide-confirm').first().getByRole('button');

    await handle.focus();
    await page.keyboard.press('Enter');
    await expect(handle).toHaveAccessibleName('Press again to confirm');
    await page.waitForTimeout(450);
    await page.keyboard.press('Enter');
    await expect(handle).toHaveAccessibleName('Paid');
});

test('a reaction is picked and taken back with the keyboard', async ({ page }) => {
    await open(page, 'emoji-reactions');

    const reactions = page.locator('.x-emoji-reactions').first();
    const add = reactions.getByRole('button', { name: 'Add a reaction' });

    await add.focus();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('button', { name: 'Thumbs up', exact: true })).toBeFocused();
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('Enter');
    await expect(reactions.getByRole('button', { name: 'Heart, 1' })).toHaveAttribute('aria-pressed', 'true');
    await expect(add).toBeFocused();

    await reactions.getByRole('button', { name: 'Heart, 1' }).focus();
    await page.keyboard.press('Enter');
    await expect(reactions.getByRole('button', { name: 'Heart, 1' })).toHaveCount(0);
});

test('the characters shut their eyes for a password', async ({ page }) => {
    await open(page, 'eye-tracker');

    const eyes = page.locator('.x-eye-tracker').first();
    const password = page.getByLabel('Password', { exact: true });

    await page.getByLabel('Email').fill('ada@example.com');
    await expect(eyes).toHaveAttribute('data-mood', 'open');
    await password.fill('lagos');
    await expect(eyes).toHaveAttribute('data-mood', 'shut');
    await page.getByRole('button', { name: 'Show password' }).click();
    await expect(eyes).toHaveAttribute('data-mood', 'peek');
    await page.getByRole('button', { name: 'Sign in' }).click();
    await expect(eyes).toHaveAttribute('data-mood', 'sad');
    await password.fill('lagos2026');
    await password.press('Enter');
    await expect(eyes).toHaveAttribute('data-mood', 'happy');
});

test('emoji are searched and put where the cursor is, with the keyboard', async ({ page }) => {
    await open(page, 'emoji-picker');

    const message = page.getByLabel('Message');

    await message.focus();
    await message.evaluate((field: HTMLTextAreaElement) => field.setSelectionRange(5, 5));
    await page.getByRole('button', { name: 'Add an emoji' }).focus();
    await page.keyboard.press('Enter');

    const picker = page.locator('.x-popover');
    const search = picker.getByRole('searchbox', { name: 'Search emoji' });

    await expect(search).toBeFocused();
    await page.keyboard.type('waving');
    await expect(picker.locator('[data-at="0-0"]')).toHaveAccessibleName('Waving hand');
    await page.keyboard.press('Enter');
    await expect(message).toHaveValue(/^Hello👋 Ngozi/);

    // Food is far down the list, and the row of kinds follows.
    await picker.getByRole('button', { name: 'Food and drink' }).click();
    await expect(picker.getByRole('button', { name: 'Grapes' })).toBeInViewport();
    await expect(picker.getByRole('button', { name: 'Food and drink' })).toHaveAttribute('aria-current', 'true');

    await page.keyboard.press('Escape');
    await expect(picker).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Add an emoji' })).toBeFocused();
});
