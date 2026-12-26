// @vitest-environment jsdom
import { mount } from '@vue/test-utils';
import axe from 'axe-core';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { XSlideConfirm } from './slide-confirm';

const show = (props: Record<string, unknown> = {}) => mount(XSlideConfirm, { props, attachTo: document.body });

beforeEach(() => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'performance'] });
    // jsdom has no layout. The handle can travel 100 pixels.
    vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(150);
    vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockReturnValue(50);
    HTMLElement.prototype.setPointerCapture = () => {};
});

afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
    document.body.replaceChildren();
});

async function slide(slider: ReturnType<typeof show>, distance: number, end = 'pointerup') {
    const handle = slider.get('button');
    const at = (clientX: number) => ({ clientX, button: 0, isPrimary: true });

    await handle.trigger('pointerdown', at(0));
    await handle.trigger('pointermove', at(distance));
    await handle.trigger(end, at(distance));
    await handle.trigger('click');
}

describe('XSlideConfirm', () => {
    it('confirms at the very end, and goes back before it', async () => {
        const slider = show({ label: 'Slide to pay' });

        await slide(slider, 97);
        expect(slider.emitted('confirm')).toBeUndefined();
        await slide(slider, 100, 'pointercancel');
        expect(slider.emitted('confirm')).toBeUndefined();
        await slide(slider, 100);
        expect(slider.emitted('confirm')).toHaveLength(1);
        expect(slider.get('button').attributes('aria-label')).toBe('Done');

        await slide(slider, 100);
        expect(slider.emitted('confirm')).toHaveLength(1);
        slider.unmount();
    });

    it('takes two presses in place of the slide', async () => {
        const slider = show();
        const handle = slider.get('button');

        await handle.trigger('click');
        expect(slider.get('[role=status]').text()).toBe('Press again to confirm');

        // Too quick, as in an accidental double click.
        vi.advanceTimersByTime(100);
        await handle.trigger('click');
        expect(slider.emitted('confirm')).toBeUndefined();

        vi.advanceTimersByTime(500);
        await handle.trigger('click');
        expect(slider.emitted('confirm')).toHaveLength(1);
        slider.unmount();
    });

    it('forgets the first press', async () => {
        const slider = show();
        const handle = slider.get('button');

        for (const forget of [() => vi.advanceTimersByTime(5000), () => handle.trigger('blur'), () => handle.trigger('keydown', { key: 'Escape' })]) {
            await handle.trigger('click');
            await forget();
            await slider.vm.$nextTick();
            expect(slider.get('[role=status]').text()).toBe('');
        }

        slider.unmount();
    });

    it('waits, then goes back when there is an error', async () => {
        const slider = show({ modelValue: true, loading: true, 'onUpdate:modelValue': (value: boolean) => slider.setProps({ modelValue: value }) });

        expect(slider.get('[role=status]').text()).toBe('Working');
        await slider.setProps({ loading: false, error: 'It failed.' });
        await slider.vm.$nextTick();

        expect(slider.props('modelValue')).toBe(false);
        expect(slider.text()).toContain('It failed.');
        expect(slider.get('button').attributes('aria-label')).toBe('Slide to try again');
        slider.unmount();
    });

    it('does nothing while disabled', async () => {
        const slider = show({ disabled: true });

        await slide(slider, 100);
        expect(slider.emitted('confirm')).toBeUndefined();
        slider.unmount();
    });

    it('has no accessibility errors', async () => {
        vi.useRealTimers();
        const slider = show({ error: 'It failed.' });
        const { violations } = await axe.run(slider.element, { rules: { 'color-contrast': { enabled: false } } });

        expect(violations.map(({ id }) => id)).toEqual([]);
        slider.unmount();
    });
});
