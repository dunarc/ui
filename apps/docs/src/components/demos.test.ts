// @vitest-environment jsdom
import { flushPromises, mount } from '@vue/test-utils';
import axe from 'axe-core';
import { beforeAll, expect, it, vi } from 'vitest';
import type { Component } from 'vue';

const demos = import.meta.glob<Component>(['./demos/*.vue', './examples/*/*.vue'], { import: 'default' });

beforeAll(() => {
    // Layout features that jsdom does not have.
    globalThis.ResizeObserver = globalThis.IntersectionObserver = class {
        observe() {}
        unobserve() {}
        disconnect() {}
    } as never;
    window.matchMedia = vi.fn().mockReturnValue({ matches: false, addEventListener: () => {}, removeEventListener: () => {} });
});

it.each(Object.entries(demos))('%s has no accessibility errors', async (_, load) => {
    const demo = mount(await load(), { attachTo: document.body });
    await flushPromises();

    // Contrast and frames need a real browser, and the page around a demo has the landmarks.
    const { violations } = await axe.run(document.body, { iframes: false, rules: { 'color-contrast': { enabled: false }, region: { enabled: false } } });
    demo.unmount();

    expect(violations.map(({ id, nodes }) => `${id}: ${nodes.map((node) => node.html).join(' ')}`)).toEqual([]);
}, 30_000);
