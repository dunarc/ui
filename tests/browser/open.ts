import type { Page } from '@playwright/test';

/** Opens a component's page once its scripts are ready. */
export async function open(page: Page, component: string): Promise<void> {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(`/components/${component}`, { waitUntil: 'networkidle' });
}
