// @vitest-environment jsdom
import { flushPromises, mount } from '@vue/test-utils';
import axe from 'axe-core';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { XEmojiReactions, type XEmojiReaction } from './emoji-reactions';

const start: XEmojiReaction[] = [
    { emoji: '🚀', name: 'Rocket', count: 3, people: ['Ada', 'Zainab', 'Tunde'] },
    { emoji: '🔥', name: 'Fire', count: 2, mine: true, people: ['Grace'] },
];

function show(props: Record<string, unknown> = {}) {
    const wrapper = mount(XEmojiReactions, {
        props: { modelValue: start, 'onUpdate:modelValue': (value: XEmojiReaction[]) => wrapper.setProps({ modelValue: value }), ...props },
        attachTo: document.body,
    });

    return wrapper;
}

const names = (wrapper: ReturnType<typeof show>) => wrapper.findAll('button').map((button) => button.attributes('aria-label'));
const inPicker = (name: string) => document.querySelector<HTMLButtonElement>(`.x-popover [aria-label="${name}"]`)!;

beforeAll(() => {
    globalThis.ResizeObserver = class {
        observe() {}
        unobserve() {}
        disconnect() {}
    } as never;
});

afterEach(() => {
    vi.useRealTimers();
    document.body.replaceChildren();
});

describe('XEmojiReactions', () => {
    it('adds yours to a reaction, and takes it back', async () => {
        const wrapper = show();

        await wrapper.get('[aria-label="Rocket, 3"]').trigger('click');
        expect(wrapper.get('[aria-label="Rocket, 4"]').attributes('aria-pressed')).toBe('true');
        await wrapper.get('[aria-label="Rocket, 4"]').trigger('click');
        expect(names(wrapper)).toEqual(['Rocket, 3', 'Fire, 2', 'Add a reaction']);
        expect(wrapper.emitted('react')).toEqual([[{ emoji: '🚀', name: 'Rocket' }, true], [{ emoji: '🚀', name: 'Rocket' }, false]]);
        wrapper.unmount();
    });

    it('drops a reaction once nobody has it', async () => {
        const wrapper = show({ modelValue: [{ emoji: '🎉', name: 'Party', count: 1, mine: true }] });

        await wrapper.get('[aria-label="Party, 1"]').trigger('click');
        expect(names(wrapper)).toEqual(['Add a reaction']);
        wrapper.unmount();
    });

    it('keeps one reaction each with single', async () => {
        const wrapper = show({ single: true });

        await wrapper.get('[aria-label="Rocket, 3"]').trigger('click');
        expect(names(wrapper)).toEqual(['Rocket, 4', 'Fire, 1', 'Add a reaction']);
        expect(wrapper.emitted('react')).toEqual([[{ emoji: '🔥', name: 'Fire' }, false], [{ emoji: '🚀', name: 'Rocket' }, true]]);
        wrapper.unmount();
    });

    it('picks from the picker, and from the longer list with a search', async () => {
        const wrapper = show({ more: [{ emoji: '🏆', name: 'Trophy' }, { emoji: '🎁', name: 'Gift' }] });

        await wrapper.get('[aria-label="Add a reaction"]').trigger('click');
        await flushPromises();
        inPicker('Party').click();
        await flushPromises();
        expect(names(wrapper)).toContain('Party, 1');

        await wrapper.get('[aria-label="Add a reaction"]').trigger('click');
        await flushPromises();
        inPicker('More emoji').click();
        await flushPromises();

        const search = document.querySelector<HTMLInputElement>('.x-popover input')!;

        search.value = 'gif';
        search.dispatchEvent(new Event('input'));
        await flushPromises();
        expect(inPicker('Trophy')).toBeNull();
        inPicker('Gift').click();
        await flushPromises();
        expect(names(wrapper)).toContain('Gift, 1');
        wrapper.unmount();
    });

    it('folds the least used ones away', async () => {
        const wrapper = show({ max: 1 });

        // Yours always stays.
        expect(names(wrapper)).toEqual(['Fire, 2', 'Show 1 more reactions', 'Add a reaction']);
        await wrapper.get('[aria-label="Show 1 more reactions"]').trigger('click');
        expect(names(wrapper)).toEqual(['Rocket, 3', 'Fire, 2', 'Add a reaction']);
        wrapper.unmount();
    });

    it('can be a like button, and can be read only', async () => {
        const like = show({ modelValue: [], picker: false, emojis: [{ emoji: '❤️', name: 'Like' }] });

        await like.get('[aria-label="Like, 0"]').trigger('click');
        expect(names(like)).toEqual(['Like, 1']);
        like.unmount();

        const fixed = show({ readonly: true });

        expect(fixed.findAll('button')).toHaveLength(0);
        expect(fixed.findAll('[role=img]').map((item) => item.attributes('aria-label'))).toEqual(['Rocket, 3', 'Fire, 2']);
        fixed.unmount();
    });

    it('shows who picked it while a finger holds it, and does not react', async () => {
        vi.useFakeTimers();
        const wrapper = show();
        const fire = wrapper.get('[aria-label="Fire, 2"]');

        await fire.trigger('pointerdown', { pointerType: 'touch' });
        await vi.advanceTimersByTimeAsync(500);
        expect(document.querySelector('.x-tooltip')?.textContent).toContain('You, Grace');

        await fire.trigger('pointerup', { pointerType: 'touch' });
        await fire.trigger('click');
        expect(wrapper.emitted('react')).toBeUndefined();
        wrapper.unmount();
    });

    it('has no accessibility errors', async () => {
        const wrapper = show();
        const { violations } = await axe.run(wrapper.element, { rules: { 'color-contrast': { enabled: false } } });

        expect(violations.map(({ id }) => id)).toEqual([]);
        wrapper.unmount();
    });
});
