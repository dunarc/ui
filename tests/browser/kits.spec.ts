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
    await dialog.getByRole('radio', { name: 'Floating menu' }).click();
    await dialog.getByRole('radio', { name: 'Card' }).click();
    await dialog.getByRole('textbox', { name: 'Name' }).fill('Acme Shop');
    await dialog.getByRole('button', { name: 'UUIDv7' }).click();
    await dialog.getByRole('switch', { name: 'Demo data' }).click();
    await readable();
    await dialog.getByRole('button', { name: 'Get the command' }).click();
    await dialog.getByRole('button', { name: 'pnpm' }).click();
    await readable();

    expect(run(await dialog.getByRole('paragraph').filter({ hasText: 'dunarc@latest' }).innerText())).toBe('pnpm dlx dunarc@latest create acme-shop --kit saas --with teams,admin --billing paddle --dashboard-layout floating --auth-layout card --ids uuid --indent 4 --no-demo');

    await dialog.getByRole('button', { name: 'the Paddle setup guide' }).click();
    await expect(dialog).toBeHidden();
    await expect(page.getByRole('list', { name: 'Paddle' })).toBeInViewport();
    await expect(page.getByRole('button', { name: 'Paddle', exact: true })).toHaveAttribute('aria-pressed', 'true');
});

test('the docs of a kit open over its page, and closing leaves it where it was', async ({ page, isMobile }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/starter-kits/saas', { waitUntil: 'networkidle' });
    await page.evaluate(() => window.scrollTo(0, 40));

    const sheet = page.getByRole('dialog', { name: 'SaaS app documentation' });
    const opener = page.getByRole('link', { name: 'Documentation' });
    const heading = (name: string) => sheet.getByRole('heading', { level: 1, name });
    const menu = sheet.getByRole('navigation', { name: 'SaaS app documentation' });

    await opener.click();
    await expect(heading('SaaS starter kit')).toBeVisible();
    await expect(page).toHaveURL(/\/starter-kits\/saas\/docs$/);
    expect(await sheet.evaluate((element) => element.getBoundingClientRect().top)).toBe(20);

    if (isMobile) {
        await sheet.getByRole('button', { name: 'Pages, now on Create an app' }).click();
        await expect(heading('SaaS starter kit')).toBeHidden();
    }

    await menu.getByRole('link', { name: 'Teams' }).click();
    await expect(heading('Teams')).toBeVisible();
    await expect(page).toHaveTitle('Teams in the SaaS app kit · DunarcUI');
    expect((await new AxeBuilder({ page }).include('[role=dialog]').analyze()).violations.map(({ id, nodes }) => `${id}: ${nodes[0]!.target.join(' ')}`)).toEqual([]);

    await sheet.getByRole('link', { name: 'Next page: Payments' }).first().click();
    await expect(heading('Payments')).toBeVisible();
    await page.goBack();
    await expect(heading('Teams')).toBeVisible();

    await page.keyboard.press('Escape');
    await expect(sheet).toBeHidden();
    await expect(page).toHaveURL(/\/starter-kits\/saas$/);
    await expect(page).toHaveTitle('SaaS app starter kit · DunarcUI');
    await expect(opener).toBeFocused();
    expect(await page.evaluate(() => window.scrollY)).toBe(40);
});

test('an address of the docs opens its page and heading, and the list follows the reading', async ({ page, isMobile }) => {
    const errors: string[] = [];

    page.on('console', (message) => message.type() === 'error' && errors.push(message.text()));
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto('/starter-kits/saas/docs/teams#invites', { waitUntil: 'networkidle' });

    const sheet = page.getByRole('dialog', { name: 'SaaS app documentation' });

    await expect(sheet.getByRole('heading', { name: 'Invites' })).toBeInViewport();

    if (!isMobile) {
        const contents = sheet.getByRole('navigation', { name: 'On this page' });

        await expect(contents.getByRole('link', { name: 'Invites' })).toHaveAttribute('aria-current', 'location');
        await contents.getByRole('link', { name: 'Roles' }).click();
        await expect(contents.getByRole('link', { name: 'Roles' })).toHaveAttribute('aria-current', 'location');
        await expect(sheet.getByRole('heading', { name: 'Roles' })).toBeInViewport();
    }

    expect(await page.evaluate(() => window.scrollY)).toBe(0);
    await sheet.getByRole('button', { name: 'Close' }).click();
    await expect(sheet).toBeHidden();
    await expect(page.getByRole('heading', { level: 1, name: 'SaaS app' })).toBeVisible();
    expect(errors).toEqual([]);
});

test('the setup guide is reached from the docs too', async ({ page, isMobile }) => {
    test.skip(isMobile, 'The sheet has no "Use this kit" button on phones.');
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/starter-kits/saas/docs/payments', { waitUntil: 'networkidle' });
    await page.getByRole('dialog', { name: 'SaaS app documentation' }).getByRole('button', { name: 'Use this kit' }).click();

    const dialog = page.getByRole('dialog', { name: 'Make your SaaS app' });

    await dialog.getByRole('button', { name: 'Command' }).click();
    await dialog.getByRole('button', { name: /setup guide/ }).click();
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await expect(page.getByRole('heading', { name: 'Set it up' })).toBeInViewport();
});

test('search engines and AI tools can read the docs of a kit', async ({ request }) => {
    const text = async (address: string) => (await request.get(address)).text();
    const html = await text('/starter-kits/saas/docs/teams');

    expect(html).toContain('Everyone who signs up gets a team of their own');
    expect(html).toContain('<link rel="canonical" href="https://ui.dunarc.com/starter-kits/saas/docs/teams">');
    expect(html.match(/<h1/g)).toHaveLength(1);
    expect(await text('/starter-kits/saas/docs/teams.md')).toMatch(/^# Teams\n/);
    expect(await text('/starter-kits/saas/llms.txt')).toContain('(https://ui.dunarc.com/starter-kits/saas/docs/teams.md)');
    expect(await text('/llms.txt')).toContain('(https://ui.dunarc.com/starter-kits/saas/llms.txt)');
});
