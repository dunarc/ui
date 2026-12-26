// @vitest-environment jsdom
import { flushPromises, mount } from '@vue/test-utils';
import axe from 'axe-core';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { nextTick } from 'vue';
import { insertEmoji, XEmojiPicker } from './emoji-picker';
import { emojiByKind } from './emoji-picker/emoji';
import { findEmojis, inTone } from './emoji-picker/emojis';

const groups = [
    { title: 'Fruit', emojis: ['🍎', '🍌', '🍉', '🍇', '🍓'].map((emoji, at) => ({ emoji, name: `Fruit ${at + 1}` })) },
    { title: 'Party', emojis: [{ emoji: '🎂', name: 'Cake', words: 'birthday celebrate' }, { emoji: '🎁', name: 'Gift', words: 'birthday' }] },
];

beforeEach(() => {
    localStorage.clear();
    // jsdom has no canvas, so the picker can't ask what the device draws.
    HTMLCanvasElement.prototype.getContext = () => null;
    globalThis.ResizeObserver = class {
        observe() {}
        unobserve() {}
        disconnect() {}
    } as never;
});

afterEach(() => {
    vi.unstubAllGlobals();
    document.body.replaceChildren();
});

async function show(props: Record<string, unknown> = {}, slots = {}) {
    const picker = mount(XEmojiPicker, { props, slots, attachTo: document.body });

    await vi.dynamicImportSettled();
    await flushPromises();

    return picker;
}

type Picker = Awaited<ReturnType<typeof show>>;
const names = (picker: Picker) => picker.findAll('[data-at]').map((button) => button.attributes('aria-label'));
const focused = () => document.activeElement?.getAttribute('aria-label');
const press = async (key: string) => {
    document.activeElement!.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
    await nextTick();
};

describe('XEmojiPicker', () => {
    it('shows every emoji by kind, and gives the one that is picked', async () => {
        const picker = await show();

        expect(picker.findAll('section').map((group) => group.attributes('aria-label'))).toEqual(['Smileys', 'People', 'Animals and nature', 'Food and drink', 'Travel and places', 'Activities', 'Objects', 'Symbols', 'Flags']);
        await picker.get('[data-at][aria-label="Party popper"]').trigger('click');
        expect(picker.emitted('pick')).toEqual([[expect.objectContaining({ emoji: '🎉', name: 'Party popper' })]]);
        picker.unmount();
    });

    it('leaves out emoji that are too new, when it can not ask the device', async () => {
        const picker = await show();

        expect(emojiByKind.smileys.some(([, name]) => name === 'Distorted face')).toBe(true);
        expect(names(picker)).not.toContain('Distorted face');
        picker.unmount();
    });

    it('puts the ones used last first, the next time', async () => {
        const first = await show();

        await first.get('[data-at][aria-label="Rocket"]').trigger('click');
        expect(first.findAll('section')[0]!.attributes('aria-label')).toBe('Smileys');
        first.unmount();

        const next = await show();

        expect(next.findAll('section')[0]!.attributes('aria-label')).toBe('Recently used');
        expect(names(next)[0]).toBe('Rocket');
        next.unmount();

        const off = await show({ recent: 0 });

        expect(names(off)[0]).toBe('Grinning face');
        off.unmount();
    });

    it('finds emoji by more than their name, and Enter picks the first', async () => {
        const picker = await show({ groups });
        const search = picker.get('input');

        await search.setValue('birth');
        expect(names(picker)).toEqual(['Cake', 'Gift']);
        expect(picker.get('section').attributes('aria-label')).toBe('2 emoji');
        await search.trigger('keydown', { key: 'Enter' });
        expect(picker.emitted('pick')![0]).toEqual([expect.objectContaining({ emoji: '🎂' })]);

        await search.setValue('spaceship race');
        expect(picker.get('[role=status]').text()).toContain('Nothing for “spaceship race”');
        picker.unmount();
    });

    it('remembers a skin tone', async () => {
        localStorage.setItem('emoji-tone', '4');
        const picker = await show();

        expect(picker.get('[data-at][aria-label="Waving hand"]').text()).toBe('👋🏾');
        expect(picker.get('[data-at][aria-label="Rocket"]').text()).toBe('🚀');
        expect(picker.find('[aria-label="Skin tone: Medium dark"]').exists()).toBe(true);
        picker.unmount();
    });

    it('moves with the arrow keys, also from one group to the next', async () => {
        const picker = await show({ groups, columns: 3 });

        picker.get<HTMLElement>('[data-at="0-0"]').element.focus();
        await press('ArrowRight');
        await press('ArrowDown');
        expect(focused()).toBe('Fruit 5');
        await press('ArrowDown');
        expect(focused()).toBe('Gift');
        await press('ArrowUp');
        expect(focused()).toBe('Fruit 5');
        expect(picker.findAll('[data-at][tabindex="0"]').map((button) => button.attributes('aria-label'))).toEqual(['Fruit 5']);

        await press('g');
        expect(focused()).toBe('Search emoji');
        picker.unmount();
    });

    it('takes pictures of your own', async () => {
        const picker = await show({ custom: [{ title: 'Team', emojis: [{ emoji: ':logo:', name: 'Logo', src: '/logo.svg' }] }] });
        const logo = picker.get('[data-at="0-0"]');

        expect(logo.get('img').attributes('src')).toBe('/logo.svg');
        await logo.trigger('click');
        expect(picker.emitted('pick')![0]).toEqual([expect.objectContaining({ emoji: ':logo:' })]);
        picker.unmount();
    });

    it.each([false, true])('opens from a button and closes on a pick, on a phone: %s', async (matches) => {
        vi.stubGlobal('matchMedia', () => ({ matches, addEventListener() {}, removeEventListener() {} }));
        const picker = await show({ groups }, { trigger: '<button>Add</button>' });

        await picker.get('button').trigger('click');
        await flushPromises();

        const cake = document.querySelector<HTMLElement>('.x-emoji-picker [aria-label="Cake"]')!;

        expect(Boolean(cake.closest('.x-popover'))).toBe(!matches);
        cake.click();
        await flushPromises();
        expect(picker.emitted('pick')).toHaveLength(1);
        expect(picker.emitted('update:open')!.at(-1)).toEqual([false]);
        picker.unmount();
    });

    it('has no accessibility errors', async () => {
        const picker = await show({ groups });
        const { violations } = await axe.run(picker.element, { rules: { 'color-contrast': { enabled: false } } });

        expect(violations.map(({ id }) => id)).toEqual([]);
        picker.unmount();
    });
});

it('puts an emoji where the cursor is', () => {
    const field = Object.assign(document.createElement('textarea'), { value: 'Hello there' });
    const typed = vi.fn();

    field.addEventListener('input', typed);
    field.setSelectionRange(5, 6);
    insertEmoji(field, '👋');
    expect(field.value).toBe('Hello👋there');
    expect(field.selectionStart).toBe(7);
    expect(typed).toHaveBeenCalledOnce();
});

it('gives everyone in an emoji the same tone, and leaves the hands they hold', () => {
    expect(inTone('✌️', 1)).toBe('✌🏻');
    expect(inTone('👩‍💻', 5)).toBe('👩🏿‍💻');
    expect(inTone('🧑‍🤝‍🧑', 3)).toBe('🧑🏽‍🤝‍🧑🏽');
});

it('searches from the start of a word', () => {
    const found = findEmojis([{ emoji: '🍀', name: 'Clover' }, { emoji: '🥰', name: 'Smile', words: 'love' }, { emoji: '💌', name: 'Love letter' }], 'love');

    expect(found.map(({ name }) => name)).toEqual(['Love letter', 'Smile']);
    expect(findEmojis([{ emoji: '🎂', name: 'Cake', words: 'celebration' }], 'celebrate')).toHaveLength(1);
});
