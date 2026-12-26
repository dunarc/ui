import { expect, test } from '@playwright/test';

test('a small audio player opens, plays and gives way to another', async ({ page }) => {
    await page.goto('/components/audio-player');

    const small = page.getByRole('group', { name: 'Market day' }).filter({ has: page.locator('[aria-expanded]') });
    const title = small.locator('[aria-expanded]').first();
    const closed = (await small.boundingBox())!.height;

    await title.scrollIntoViewIfNeeded();
    await title.press('Enter');
    await expect(title).toHaveAttribute('aria-expanded', 'true');
    await expect.poll(async () => (await small.boundingBox())!.height).toBeGreaterThan(closed + 80);

    await small.getByRole('button', { name: 'Play', exact: true }).click();
    await expect.poll(() => small.locator('audio').evaluate((element: HTMLAudioElement) => element.currentTime)).toBeGreaterThan(0.3);

    const line = small.getByRole('slider');

    await line.press('End');
    await line.press('PageDown');
    await expect(line).toHaveAttribute('aria-valuetext', /^0:1\d of 0:26$/);

    const note = page.getByRole('group', { name: 'Your voice note' });

    await note.getByRole('button', { name: 'Play' }).click();
    await expect(note.getByRole('button', { name: 'Pause' })).toBeVisible();
    await expect(small.getByRole('button', { name: 'Play', exact: true })).toBeVisible();
});

test('a video plays from its chapters and keys, and hides its controls', async ({ page }) => {
    await page.goto('/components/video-player');

    const player = page.locator('.x-video-player').first();
    const video = player.locator('video');

    test.skip(!(await video.evaluate((element: HTMLVideoElement) => element.canPlayType('video/mp4; codecs="avc1.42E01E"'))), 'This browser has no H.264');

    await page.locator('.x-playlist').first().getByRole('button', { name: /Kitchen/ }).click();
    await expect.poll(() => video.evaluate((element: HTMLVideoElement) => element.currentTime)).toBeGreaterThan(24.6);
    await expect(player.getByText('Clear the counters')).toBeVisible();

    await player.hover();
    await player.getByRole('button', { name: 'Settings' }).press('Enter');
    await player.getByRole('button', { name: /^Speed/ }).press('Enter');
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Enter');
    expect(await video.evaluate((element: HTMLVideoElement) => element.playbackRate)).toBe(1.25);

    await page.mouse.move(0, 0);
    await expect(player.getByRole('slider', { name: 'Go to a moment' }).locator('xpath=../..')).toHaveCSS('opacity', '0', { timeout: 6000 });
    await page.keyboard.press('k');
    await expect(player.getByRole('button', { name: 'Play', exact: true }).first()).toBeVisible();
});

test('nothing loads from YouTube before a press', async ({ page }) => {
    const asked: string[] = [];

    await page.route(/^https:\/\/[^/]*(youtube|ytimg|vimeo)/, (route) => {
        asked.push(route.request().url());

        return route.abort();
    });
    await page.goto('/components/video-player');

    const player = page.getByRole('group', { name: 'Big Buck Bunny' });

    await player.scrollIntoViewIfNeeded();
    expect(asked).toEqual([]);
    await player.getByRole('button', { name: 'Play' }).click();
    await expect.poll(() => asked.some((url) => url.includes('youtube-nocookie.com/embed/aqz-KE-bpKQ'))).toBe(true);
});
