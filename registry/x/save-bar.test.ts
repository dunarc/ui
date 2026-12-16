// @vitest-environment jsdom
import { mount } from '@vue/test-utils';
import type { VueWrapper } from '@vue/test-utils';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { defineComponent, h, nextTick, ref } from 'vue';
import { XSaveBar } from './save-bar';

const wrappers: VueWrapper[] = [];

function bar(props: Record<string, unknown> = {}, slots: Record<string, () => unknown> = {}) {
    const wrapper = mount(XSaveBar, { props: { dirty: true, description: 'Name and due date.', ...props }, slots, attachTo: document.body });
    wrappers.push(wrapper);

    return wrapper;
}

const button = (wrapper: VueWrapper, text: string) => wrapper.findAll('button').find((item) => item.text().startsWith(text))!;

/** Presses ⌘S, or Ctrl+S, on the page and says whether the browser's own save was stopped. */
function pressSave(modifier: 'metaKey' | 'ctrlKey' = 'metaKey') {
    const event = new KeyboardEvent('keydown', { key: 's', [modifier]: true, cancelable: true, bubbles: true });
    window.dispatchEvent(event);

    return event.defaultPrevented;
}

afterEach(() => {
    wrappers.splice(0).forEach((wrapper) => wrapper.unmount());
    vi.useRealTimers();
});

describe('XSaveBar', () => {
    it('shows a named region with what changed while there are changes', async () => {
        const wrapper = bar({ dirty: false });
        expect(wrapper.find('[role="region"]').exists()).toBe(false);
        expect(wrapper.get('[role="status"]').text()).toBe('');

        await wrapper.setProps({ dirty: true });
        expect(wrapper.get('[role="region"]').attributes('aria-label')).toBe('Unsaved changes');
        expect(wrapper.get('[role="region"]').text()).toContain('Name and due date.');
        expect(wrapper.get('[role="status"]').text()).toBe('Unsaved changes');
    });

    it('saves and discards from its buttons, and saves on ⌘S or Ctrl+S', async () => {
        const wrapper = bar();

        await button(wrapper, 'Save changes').trigger('click');
        await button(wrapper, 'Discard').trigger('click');
        expect(pressSave()).toBe(true);
        expect(pressSave('ctrlKey')).toBe(true);

        expect(wrapper.emitted('save')).toHaveLength(3);
        expect(wrapper.emitted('discard')).toHaveLength(1);

        await wrapper.setProps({ dirty: false });
        expect(pressSave()).toBe(false);
        await wrapper.setProps({ dirty: true, shortcut: false });
        expect(pressSave()).toBe(false);
        expect(wrapper.emitted('save')).toHaveLength(3);
    });

    it('waits while saving and refuses to save while disabled', async () => {
        const wrapper = bar({ saving: true });
        expect(button(wrapper, 'Save changes').attributes('aria-busy')).toBe('true');
        expect(button(wrapper, 'Discard').attributes('disabled')).toBeDefined();
        pressSave();

        await wrapper.setProps({ saving: false, disabled: true });
        expect(button(wrapper, 'Save changes').attributes('disabled')).toBeDefined();
        expect(pressSave()).toBe(true);

        expect(wrapper.emitted('save')).toBeUndefined();
    });

    it('says the changes were saved for a moment after a save, and closes at once after a reset', async () => {
        vi.useFakeTimers();
        const wrapper = bar({ saving: true });

        await wrapper.setProps({ dirty: false });
        expect(wrapper.get('[role="region"]').text()).toContain('Changes saved');
        expect(wrapper.get('[role="status"]').text()).toBe('Changes saved');
        await wrapper.setProps({ saving: false });
        expect(wrapper.find('[role="region"]').exists()).toBe(true);

        vi.advanceTimersByTime(1600);
        await nextTick();
        expect(wrapper.find('[role="region"]').exists()).toBe(false);

        await wrapper.setProps({ dirty: true });
        await wrapper.setProps({ dirty: false });
        expect(wrapper.find('[role="region"]').exists()).toBe(false);
    });

    it('asks before the page closes while there are changes, unless told not to', async () => {
        const wrapper = bar();
        const leave = () => {
            const event = new Event('beforeunload', { cancelable: true });
            window.dispatchEvent(event);

            return event.defaultPrevented;
        };

        expect(leave()).toBe(true);
        await wrapper.setProps({ guard: false });
        expect(leave()).toBe(false);
        await wrapper.setProps({ guard: true, dirty: false });
        expect(leave()).toBe(false);
    });

    it('gives ⌘S to the bar around the focused field', async () => {
        const first = ref(0);
        const second = ref(0);
        const page = mount(
            defineComponent(() => () => [
                h('form', { id: 'one' }, [h('input', { id: 'a' }), h(XSaveBar, { dirty: true, onSave: () => first.value++ })]),
                h('form', { id: 'two' }, [h('input', { id: 'b' }), h(XSaveBar, { dirty: true, onSave: () => second.value++ })]),
            ]),
            { attachTo: document.body },
        );
        wrappers.push(page);

        pressSave();
        page.get<HTMLInputElement>('#b').element.focus();
        pressSave();

        expect([first.value, second.value]).toEqual([1, 1]);
    });

    it('is a plain row inline, with its idle words while nothing changed', async () => {
        const wrapper = bar({ position: 'inline', dirty: false }, { idle: () => 'Saved to your account' });
        expect(wrapper.text()).toContain('Saved to your account');
        expect(wrapper.classes()).not.toContain('sticky');

        await wrapper.setProps({ dirty: true });
        await nextTick();
        expect(wrapper.get('[role="region"]').classes()).not.toContain('bg-foreground');
    });

    it('gives focus back to the field when the buttons go', async () => {
        const dirty = ref(true);
        const page = mount(
            defineComponent(() => () => [h('input', { id: 'name' }), h(XSaveBar, { dirty: dirty.value, onDiscard: () => (dirty.value = false) })]),
            { attachTo: document.body },
        );
        wrappers.push(page);

        const field = page.get<HTMLInputElement>('#name').element;
        const discard = page.findAll<HTMLButtonElement>('button').find((item) => item.text() === 'Discard')!.element;
        field.focus();
        field.dispatchEvent(new FocusEvent('focusout', { bubbles: true, relatedTarget: discard }));
        discard.focus();
        discard.click();
        await nextTick();
        await nextTick();

        expect(document.activeElement).toBe(field);
    });
});
