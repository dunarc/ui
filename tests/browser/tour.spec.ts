import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { open } from './open';

/** The tour's card, and a press on its Next button that waits for the next step. */
function tour(page: Page) {
    const card = page.locator('.x-tour-card');
    const title = card.locator('h2').first();

    return {
        card,
        title,
        async next(expected: string) {
            await card.getByRole('button', { name: 'Next', exact: true }).click();
            await expect(title).toHaveText(expected);
        },
    };
}

test('the docs tour walks the Tour page, visits Popover and comes back', async ({ page, isMobile }) => {
    test.skip(isMobile, 'The phone has its own walk below.');

    const errors: string[] = [];

    page.on('pageerror', (error) => errors.push(error.message));

    await open(page, 'tour');
    await page.getByRole('button', { name: 'Take the tour' }).first().click();

    const { card, title, next } = tour(page);

    await expect(title).toHaveText('This page is a tour too');
    await expect(card.getByRole('button', { name: 'Next', exact: true })).toBeFocused();
    await expect(card).toContainText('1 of 11');

    await next('Copy page');
    await next('Hand this page to your AI');

    // The menu stays open under the tour, and the page is still easy to read.
    await expect(page.getByRole('menu')).toBeVisible();
    await expect(page.getByRole('menuitem', { name: 'Open in Claude' })).toBeVisible();

    const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).exclude('[aria-hidden="true"]').analyze();

    expect(violations.map(({ id, nodes }) => `${id}: ${nodes.map((node) => node.target.join(' ')).join(', ')}`)).toEqual([]);

    await next('Read in order');
    await expect(page.getByRole('menu')).toBeHidden();
    await next('On this page');
    await next('Over to Popover');

    // This step waits for the link itself.
    await expect(card.getByRole('button', { name: 'Next', exact: true })).toBeHidden();
    await page.locator('nav[aria-label="Docs"] a[href="/components/popover"]').click();
    await expect(page).toHaveURL(/\/components\/popover$/);
    await expect(title).toHaveText('Popover');

    await next('Back to Tour');
    await next('Your own tour is one list of steps');
    await expect(page).toHaveURL(/\/components\/tour$/);
    await next('Every option');
    await next('That is the tour');

    await card.getByRole('button', { name: 'Done' }).click();
    await expect(card).toBeHidden();
    expect(errors).toEqual([]);
});

test('the arrow keys move the tour and Esc ends it', async ({ page, isMobile }) => {
    test.skip(isMobile, 'Phones have no keyboard.');

    await open(page, 'tour');
    await page.getByRole('button', { name: 'Take the tour' }).first().click();

    const { card, title } = tour(page);

    await expect(title).toHaveText('This page is a tour too');
    await page.keyboard.press('ArrowRight');
    await expect(title).toHaveText('Copy page');
    await page.keyboard.press('ArrowLeft');
    await expect(title).toHaveText('This page is a tour too');
    await page.keyboard.press('Escape');
    await expect(card).toBeHidden();

    // Focus goes back to the button that started it.
    await expect(page.getByRole('button', { name: 'Take the tour' }).first()).toBeFocused();
});

test('on a phone the tour docks at the bottom and skips what the phone hides', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'Only phones dock the card.');

    await open(page, 'tour');
    await page.getByRole('button', { name: 'Take the tour' }).first().tap();

    const { card, title } = tour(page);
    const seen: string[] = [];

    await expect(title).toHaveText('This page is a tour too');

    for (let step = 0; step < 11; step++) {
        const heading = (await title.textContent())!;

        seen.push(heading);

        if (step > 0) {
            // Docked to the bottom edge, full width.
            const box = (await card.boundingBox())!;
            const screen = page.viewportSize()!;

            expect(Math.round(box.y + box.height)).toBe(screen.height);
            expect(Math.round(box.width)).toBe(screen.width);
        }

        const done = card.getByRole('button', { name: 'Done' });

        if (await done.isVisible()) {
            await done.tap();
            break;
        }

        await card.getByRole('button', { name: 'Next', exact: true }).tap();
        await expect(title).not.toHaveText(heading);
    }

    await expect(card).toBeHidden();
    expect(seen).toContain('Popover');
    expect(seen).not.toContain('Over to Popover');
    expect(seen.at(-1)).toBe('That is the tour');
    await expect(page).toHaveURL(/\/components\/tour$/);
});
