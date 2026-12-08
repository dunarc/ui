import { readFileSync } from 'node:fs';
import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const pages = [...readFileSync('apps/docs/dist/sitemap.xml', 'utf8').matchAll(/<loc>https:\/\/[^/<]+([^<]*)<\/loc>/g)].map((match) => match[1] || '/');

for (const path of pages) {
    test(`${path} has no errors and is easy to read`, async ({ page, isMobile }) => {
        const errors: string[] = [];

        page.on('pageerror', (error) => errors.push(error.message));
        page.on('console', (message) => message.type() === 'error' && errors.push(message.text()));

        await page.emulateMedia({ reducedMotion: 'reduce' });

        // Colors are the same on a phone, so it checks one theme.
        for (const theme of isMobile ? ['light'] : ['light', 'dark']) {
            await page.addInitScript((value) => localStorage.setItem('appearance', value), theme);
            await page.goto(path, { waitUntil: 'networkidle' });
            await expect(page.locator('html')).toHaveClass(theme === 'dark' ? /\bdark\b/ : /^(?!.*\bdark\b)/);

            const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).exclude('[aria-hidden="true"]').analyze();

            expect(violations.map(({ id, nodes }) => `${id}: ${nodes.map((node) => node.target.join(' ')).join(', ')}`), `Accessibility in ${theme}`).toEqual([]);
        }

        if (isMobile) {
            await page.setViewportSize({ width: 320, height: 640 });
            expect(await page.evaluate(() => document.documentElement.scrollWidth), 'The page fits a screen 320 pixels wide').toBe(320);
        }

        expect(errors).toEqual([]);
    });
}
