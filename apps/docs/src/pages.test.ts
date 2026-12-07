// @vitest-environment jsdom
import { flushPromises, mount, type VueWrapper } from '@vue/test-utils';
import axe from 'axe-core';
import { afterEach, beforeAll, expect, it, vi } from 'vitest';
import DashboardDemo from './DashboardDemo.vue';
import DisplayDemo from './DisplayDemo.vue';

beforeAll(() => {
    // Layout features that jsdom does not have.
    globalThis.ResizeObserver = globalThis.IntersectionObserver = class {
        observe() {}
        unobserve() {}
        disconnect() {}
    } as never;
    window.matchMedia = vi.fn().mockReturnValue({ matches: false, addEventListener: () => {}, removeEventListener: () => {} });
});

let mounted: VueWrapper;

afterEach(() => mounted.unmount());

// These two pages use every display component, so this covers them all. Contrast needs a real browser.
it.each([
    ['components', DisplayDemo],
    ['dashboard', DashboardDemo],
])('the %s page has no accessibility errors', async (_, page) => {
    mounted = mount(page, { attachTo: document.body });
    await flushPromises();

    const { violations } = await axe.run(document.body, { rules: { 'color-contrast': { enabled: false }, region: { enabled: false } } });

    expect(violations.map(({ id, nodes }) => `${id}: ${nodes.map((node) => node.html).join(' ')}`)).toEqual([]);
}, 30_000);
