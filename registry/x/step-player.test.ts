// @vitest-environment jsdom
import { flushPromises, mount } from '@vue/test-utils';
import axe from 'axe-core';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { XStepPlayer } from './step-player';

const steps = [
    { title: 'One', description: 'The first.' },
    { title: 'Two', description: 'The second.' },
    { title: 'Three', description: 'The third.' },
];

/** Stands in for the browser's own animation, which a test finishes by hand. */
interface Run {
    play: ReturnType<typeof vi.fn>;
    pause: ReturnType<typeof vi.fn>;
    cancel: ReturnType<typeof vi.fn>;
    onfinish?: () => void;
}
let runs: Run[] = [];
const last = () => runs.at(-1)!;

async function fillUp() {
    last().onfinish!();
    await flushPromises();
}

beforeEach(() => {
    runs = [];
    HTMLElement.prototype.animate = vi.fn(() => {
        const run: Run = { play: vi.fn(), pause: vi.fn(), cancel: vi.fn() };

        runs.push(run);

        return run as unknown as Animation;
    });
});

afterEach(() => {
    delete (HTMLElement.prototype as Partial<HTMLElement>).animate;
    document.body.replaceChildren();
});

const show = (props: Record<string, unknown> = {}, slots = {}) => mount(XStepPlayer, { props: { steps, ...props }, slots, attachTo: document.body });
const now = (player: ReturnType<typeof show>) => {
    const dots = player.find('[role=slider]');

    return dots.exists() ? dots.attributes('aria-valuetext') : player.get('[aria-current=step]').attributes('aria-label');
};

describe('XStepPlayer', () => {
    it('waits for Play, moves on when a step is full, and plays again', async () => {
        const player = show();

        expect(last().play).not.toHaveBeenCalled();
        await player.get('[aria-label=Play]').trigger('click');
        expect(last().play).toHaveBeenCalled();

        await fillUp();
        expect(now(player)).toBe('Step 2: Two');
        expect(last().play).toHaveBeenCalled();
        await fillUp();
        await fillUp();
        expect(now(player)).toBe('Step 3: Three');
        expect(player.emitted('end')).toHaveLength(1);

        await player.get('[aria-label="Play again"]').trigger('click');
        await flushPromises();
        expect(now(player)).toBe('Step 1: One');
        expect(last().play).toHaveBeenCalled();
        player.unmount();
    });

    it('goes round with loop, and starts by itself with autoplay', async () => {
        const player = show({ loop: true, autoplay: true, modelValue: 2, 'onUpdate:modelValue': (value: number) => player.setProps({ modelValue: value }) });

        await flushPromises();
        expect(last().play).toHaveBeenCalled();
        await fillUp();
        expect(now(player)).toBe('Step 1: One');
        player.unmount();
    });

    it('does not start by itself when the visitor asks for less motion', async () => {
        document.documentElement.style.setProperty('--x-motion', 'none');
        const player = show({ autoplay: true });

        await flushPromises();
        expect(player.find('[aria-label=Play]').exists()).toBe(true);
        document.documentElement.style.removeProperty('--x-motion');
        player.unmount();
    });

    it('waits while the pointer is on the content', async () => {
        const player = show({ playing: true }, { default: '<p>Content</p>' });
        const content = player.get('p').element.parentElement!;

        content.dispatchEvent(Object.assign(new Event('pointerenter'), { pointerType: 'mouse' }));
        await flushPromises();
        expect(last().pause).toHaveBeenCalled();
        last().play.mockClear();
        content.dispatchEvent(new Event('pointerleave'));
        await flushPromises();
        expect(last().play).toHaveBeenCalled();
        player.unmount();
    });

    it('goes to a step, and steps by hand without filling up', async () => {
        const player = show({ controls: false, arrows: true });

        expect(runs).toHaveLength(0);
        expect(player.get('[aria-label=Back]').attributes('disabled')).toBeDefined();
        await player.get('[aria-label=Next]').trigger('click');
        expect(now(player)).toBe('Step 2: Two');
        await player.get('[role=slider]').trigger('keydown', { key: 'End' });
        expect(now(player)).toBe('Step 3: Three');
        expect(player.get('[aria-label=Next]').attributes('disabled')).toBeDefined();
        player.unmount();
    });

    it('moves with a swipe, and with a tap in stories', async () => {
        const player = show({ variant: 'bars' }, { default: '<p>Content</p>' });
        const content = player.get('p').element.parentElement!;
        const send = (type: string, clientX: number) => content.dispatchEvent(Object.assign(new Event(type, { bubbles: true }), { clientX, clientY: 0, pointerType: 'touch' }));

        vi.spyOn(content, 'getBoundingClientRect').mockReturnValue({ left: 0, width: 300 } as DOMRect);
        send('pointerdown', 200);
        send('pointerup', 100);
        await flushPromises();
        expect(now(player)).toBe('Step 2: Two');
        send('pointerdown', 250);
        send('pointerup', 250);
        await flushPromises();
        expect(now(player)).toBe('Step 3: Three');
        send('pointerdown', 20);
        send('pointerup', 20);
        await flushPromises();
        expect(now(player)).toBe('Step 2: Two');
        player.unmount();
    });

    it('goes to the nearest dot, and slides from one to the next', async () => {
        const player = show();
        const slider = player.get('[role=slider]');

        HTMLElement.prototype.setPointerCapture = () => {};
        player.findAll('[data-dot]').forEach((dot, at) => vi.spyOn(dot.element, 'getBoundingClientRect').mockReturnValue({ left: at * 16, right: at * 16 + 8 } as DOMRect));

        await slider.trigger('pointermove', { clientX: 40, button: 0 });
        expect(now(player)).toBe('Step 1: One');
        await slider.trigger('pointerdown', { clientX: 14, button: 0 });
        expect(now(player)).toBe('Step 2: Two');
        await slider.trigger('pointermove', { clientX: 60, button: 0 });
        expect(now(player)).toBe('Step 3: Three');
        await slider.trigger('pointerup');
        await slider.trigger('keydown', { key: 'ArrowLeft' });
        expect(now(player)).toBe('Step 2: Two');
        player.unmount();
    });

    it('shows the nearest dots and a count when there are many', async () => {
        const player = show({ steps: 14, modelValue: 8 });

        expect(player.findAll('[data-dot]').map((dot) => Number(dot.attributes('data-dot')))).toEqual([5, 6, 7, 8, 9, 10, 11]);
        expect(player.text()).toContain('9 of 14');
        player.unmount();
    });

    it.each(['dots', 'bars', 'list'])('has no accessibility errors as %s', async (variant) => {
        const player = show({ variant });
        const { violations } = await axe.run(player.element, { rules: { 'color-contrast': { enabled: false } } });

        expect(violations.map(({ id }) => id)).toEqual([]);
        player.unmount();
    });
});
