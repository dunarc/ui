// @vitest-environment jsdom
import { mount } from '@vue/test-utils';
import axe from 'axe-core';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { XImageCompare } from './image-compare';

const show = (props: Record<string, unknown> = {}) => mount(XImageCompare, { props: { before: '/a.webp', after: '/b.webp', afterAlt: 'A room', ...props }, attachTo: document.body });
const at = (clientX: number, clientY = 0, more = {}) => ({ clientX, clientY, button: 0, isPrimary: true, pointerType: 'mouse', ...more });
const where = (compare: ReturnType<typeof show>) => Number(compare.get('[role=slider]').attributes('aria-valuenow'));

beforeEach(() => {
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue({ left: 0, top: 0, width: 200, height: 100 } as DOMRect);
    HTMLElement.prototype.setPointerCapture = () => {};
});

afterEach(() => {
    vi.restoreAllMocks();
    document.body.replaceChildren();
});

describe('XImageCompare', () => {
    it('moves the line while it is dragged', async () => {
        const compare = show();

        await compare.trigger('pointermove', at(20));
        expect(where(compare)).toBe(50);

        await compare.trigger('pointerdown', at(50));
        await compare.trigger('pointermove', at(150));
        expect(where(compare)).toBe(75);
        await compare.trigger('pointermove', at(900));
        expect(where(compare)).toBe(100);

        await compare.trigger('pointerup', at(900));
        await compare.trigger('pointermove', at(20));
        expect(where(compare)).toBe(100);
        compare.unmount();
    });

    it('follows the mouse, and not a finger', async () => {
        const compare = show({ follow: true });

        await compare.trigger('pointermove', at(20));
        expect(where(compare)).toBe(10);
        await compare.trigger('pointermove', at(180, 0, { pointerType: 'touch' }));
        expect(where(compare)).toBe(10);
        compare.unmount();
    });

    it('up and down, a finger scrolls unless it is on the handle', async () => {
        const compare = show({ orientation: 'vertical' });

        await compare.trigger('pointerdown', at(0, 80, { pointerType: 'touch' }));
        expect(where(compare)).toBe(50);
        await compare.get('[role=slider]').trigger('pointerdown', at(0, 80, { pointerType: 'touch' }));
        expect(where(compare)).toBe(80);
        compare.unmount();
    });

    it('moves with the keyboard', async () => {
        const compare = show();
        const handle = compare.get('[role=slider]');

        await handle.trigger('keydown', { key: 'ArrowRight' });
        expect(where(compare)).toBe(52);
        await handle.trigger('keydown', { key: 'ArrowLeft', shiftKey: true });
        expect(where(compare)).toBe(42);
        await handle.trigger('keydown', { key: 'End' });
        expect(where(compare)).toBe(100);
        await handle.trigger('keydown', { key: 'Home' });
        expect(where(compare)).toBe(0);
        compare.unmount();
    });

    it('has no accessibility errors', async () => {
        const compare = show();
        const { violations } = await axe.run(compare.element, { rules: { 'color-contrast': { enabled: false } } });

        expect(violations.map(({ id }) => id)).toEqual([]);
        compare.unmount();
    });
});
