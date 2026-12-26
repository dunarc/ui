import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test('the Products menu opens by keyboard and closes when a link is followed', async ({ page, isMobile }) => {
    test.skip(isMobile, 'Phones have a menu of their own.');
    await page.goto('/');

    const trigger = page.getByRole('banner').getByRole('button', { name: 'Products' });
    const kits = page.getByRole('banner').getByRole('link', { name: 'Starter kits' });

    await trigger.press('Enter');
    await expect(kits).toBeVisible();
    await expect(page.getByRole('banner').getByRole('link')).toContainText(['Icons', 'Create', 'MCP server', 'AI skills', 'Just added']);

    await page.waitForTimeout(400);
    expect((await new AxeBuilder({ page }).include('header').analyze()).violations).toEqual([]);

    await kits.click();
    await expect(page).toHaveURL(/\/starter-kits$/);
    await expect(kits).toBeHidden();
    await expect(trigger).toHaveAttribute('data-current', '');
});

test('the phone menu lists every product', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'Wider screens have the menu in the header.');
    await page.goto('/');
    await page.getByRole('button', { name: 'Open menu' }).tap();

    const menu = page.getByRole('dialog', { name: 'Menu' });

    for (const name of [/^Components/, /^Starter kits/, /^Icons/, /^Create/, /^MCP server/, /^AI skills/, /^Docs/, /^GitHub/]) {
        await expect(menu.getByRole('link', { name })).toBeVisible();
    }

    await menu.getByRole('link', { name: /^MCP server/ }).tap();
    await expect(page).toHaveURL(/\/docs\/mcp$/);
    await expect(menu).toBeHidden();
});
