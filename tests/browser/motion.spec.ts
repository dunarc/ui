import { expect, test, type Page } from '@playwright/test';

/** Opens a component's page with motion on, as most visitors see it. */
async function openMoving(page: Page, component: string): Promise<void> {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.goto(`/components/${component}`, { waitUntil: 'networkidle' });
}

test('the reduced-motion setting turns every motion off', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/components/button', { waitUntil: 'networkidle' });

    expect(await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--x-motion').trim())).toBe('none');
});

test('the tab highlight settles under the chosen tab', async ({ page }) => {
    await openMoving(page, 'tabs');

    const list = page.getByRole('tablist', { name: 'Customer', exact: true }).first();
    const tab = list.getByRole('tab', { name: 'People' });

    await tab.click();
    await expect(tab).toHaveAttribute('aria-selected', 'true');

    // Waits for the spring to finish, then compares the highlight with the tab.
    await expect
        .poll(async () => {
            const [indicator, chosen] = await Promise.all([list.locator('> span[aria-hidden]').boundingBox(), tab.boundingBox()]);

            return indicator && chosen ? Math.round(Math.abs(indicator.x - chosen.x) + Math.abs(indicator.width - chosen.width)) : Infinity;
        })
        .toBeLessThan(2);
});

test('a number rolls to its new value and screen readers get it once', async ({ page }) => {
    await openMoving(page, 'number-ticker');

    const ticker = page.locator('article .x-number-ticker').first();
    const before = Number((await ticker.textContent())!.replace(/\D/g, ''));

    await page.locator('article').getByRole('button', { name: 'New day' }).first().click();

    const label = ticker.locator('.sr-only');

    await expect(label).toHaveText(/^[\d,]+$/);
    expect(Number((await label.textContent())!.replace(/\D/g, ''))).toBeGreaterThan(before);
});

test('the theme toggle ends on the chosen theme after its reveal', async ({ page }) => {
    await openMoving(page, 'theme-toggle');

    const html = page.locator('html');
    const dark = (await html.getAttribute('class'))?.includes('dark');

    await page.locator('article').getByRole('button', { name: dark ? 'Use light mode' : 'Use dark mode' }).first().click();

    await expect(html).toHaveClass(dark ? /^(?!.*\bdark\b)/ : /\bdark\b/);
    await expect(html).not.toHaveAttribute('data-theme-reveal');
});
