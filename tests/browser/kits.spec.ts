import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const run = (text: string) => text.replace(/\s+/g, ' ').trim();

test('starter kits can be searched and filtered', async ({ page, isMobile }) => {
    await page.goto('/starter-kits', { waitUntil: 'networkidle' });

    const list = page.getByRole('region', { name: 'Starter kits' });

    await expect(list.getByText('2 starter kits')).toBeVisible();

    if (isMobile) {
        await page.getByRole('button', { name: 'Filter' }).click();
    }

    await page.getByRole('checkbox', { name: 'Payments' }).click();
    await expect(list.getByText('1 starter kit', { exact: true })).toBeVisible();
    await page.getByRole('checkbox', { name: 'Business' }).click();
    await expect(list.getByText('No starter kit fits those filters')).toBeVisible();
    await list.getByRole('button', { name: 'Clear filters' }).click();
    await page.getByRole('searchbox', { name: 'Search starter kits' }).fill('settings');
    await list.getByRole('link', { name: /SaaS app/ }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'SaaS app' })).toBeVisible();
});

test('the pictures of a kit lead from one screen to the next', async ({ page, isMobile }) => {
    await page.goto('/starter-kits/saas', { waitUntil: 'networkidle' });

    const picture = page.getByRole('img', { name: isMobile ? /on a phone/ : /^The SaaS app: / });

    await expect(picture).toHaveAttribute('alt', /Overview$/);
    await page.getByRole('button', { name: 'Projects', exact: true }).first().click();
    await expect(picture).toHaveAttribute('alt', /Projects$/);
    await page.getByRole('button', { name: isMobile ? 'Desktop' : 'Phone' }).click();
    await expect(page.getByRole('img', { name: isMobile ? 'The SaaS app: Projects' : 'The SaaS app on a phone: Projects' })).toBeVisible();
});

test('the dialog gives the command for what was picked', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/starter-kits/saas', { waitUntil: 'networkidle' });
    await page.getByRole('button', { name: 'Use this kit' }).click();

    const dialog = page.getByRole('dialog', { name: 'Make your SaaS app' });
    const readable = async () => expect((await new AxeBuilder({ page }).include('[role=dialog]').analyze()).violations.map(({ id, nodes }) => `${id}: ${nodes[0]!.target.join(' ')}`)).toEqual([]);

    await expect(dialog.getByRole('checkbox', { name: 'Webhooks' })).toBeDisabled();
    await dialog.getByRole('checkbox', { name: 'Owner admin' }).click();
    await dialog.getByRole('radio', { name: 'Paddle' }).click();
    await readable();
    await dialog.getByRole('button', { name: 'Next' }).click();
    await dialog.getByRole('radio', { name: 'Card' }).click();
    await dialog.getByRole('textbox', { name: 'Name' }).fill('Acme Shop');
    await dialog.getByRole('button', { name: 'UUIDv7' }).click();
    await dialog.getByRole('switch', { name: 'Demo data' }).click();
    await readable();
    await dialog.getByRole('button', { name: 'Get the command' }).click();
    await dialog.getByRole('button', { name: 'pnpm' }).click();
    await readable();

    expect(run(await dialog.getByRole('paragraph').filter({ hasText: 'dunarc@latest' }).innerText())).toBe('pnpm dlx dunarc@latest create acme-shop --kit saas --with teams,admin --billing paddle --auth-layout card --ids uuid --indent 4 --no-demo');

    await dialog.getByRole('button', { name: 'the Paddle setup guide' }).click();
    await expect(dialog).toBeHidden();
    await expect(page.getByRole('list', { name: 'Paddle' })).toBeInViewport();
    await expect(page.getByRole('button', { name: 'Paddle', exact: true })).toHaveAttribute('aria-pressed', 'true');
});
