// @vitest-environment jsdom
import { mount } from '@vue/test-utils';
import type { VueWrapper } from '@vue/test-utils';
import { afterEach, describe, expect, it } from 'vitest';
import { defineComponent, h, nextTick, ref } from 'vue';
import { XSelectionBar, XSelectionBarAction } from './selection-bar';

const wrappers: VueWrapper[] = [];

function bar(props: Record<string, unknown> = {}) {
    const wrapper = mount(XSelectionBar, {
        props: { count: 2, label: 'Selected projects', ...props },
        slots: { default: () => [h(XSelectionBarAction, { onClick: () => wrapper.emit('archived') }, () => 'Archive'), h(XSelectionBarAction, { danger: true }, () => 'Delete')] },
        attachTo: document.body,
    });
    wrappers.push(wrapper);

    return wrapper;
}

afterEach(() => {
    wrappers.splice(0).forEach((wrapper) => wrapper.unmount());
});

describe('XSelectionBar', () => {
    it('shows a named toolbar with the count while something is selected', async () => {
        const wrapper = bar({ count: 0 });
        expect(wrapper.find('[role="toolbar"]').exists()).toBe(false);
        expect(wrapper.get('[role="status"]').text()).toBe('');

        await wrapper.setProps({ count: 3 });
        expect(wrapper.get('[role="toolbar"]').attributes('aria-label')).toBe('Selected projects');
        expect(wrapper.get('[role="toolbar"]').text()).toContain('3 selected');
        expect(wrapper.get('[role="status"]').text()).toBe('3 selected');
    });

    it('clears with the close button and with Escape', async () => {
        const wrapper = bar();

        await wrapper.get('[aria-label="Clear the selection"]').trigger('click');
        await wrapper.get('[role="toolbar"]').trigger('keydown', { key: 'Escape' });

        expect(wrapper.emitted('clear')).toHaveLength(2);
    });

    it('offers to select everything until everything is selected', async () => {
        const wrapper = bar({ count: 2, total: 40 });
        const selectAll = () => wrapper.findAll('button').find((button) => button.text() === 'Select all 40');

        await selectAll()!.trigger('click');
        expect(wrapper.emitted('selectAll')).toHaveLength(1);

        await wrapper.setProps({ count: 40 });
        expect(selectAll()).toBeUndefined();
    });

    it('passes clicks to its actions and marks a red one', async () => {
        const wrapper = bar();
        const [archive, remove] = wrapper.findAll('[role="toolbar"] button');

        await archive!.trigger('click');
        expect(wrapper.emitted('archived')).toHaveLength(1);
        expect(remove!.classes().join(' ')).toContain('destructive');
    });

    it('gives focus back to where it was when the bar goes', async () => {
        const count = ref(1);
        const page = mount(
            defineComponent(() => () => [
                h('button', { id: 'row' }, 'Row'),
                h(XSelectionBar, { count: count.value, onClear: () => (count.value = 0) }, () => h(XSelectionBarAction, null, () => 'Archive')),
            ]),
            { attachTo: document.body },
        );
        wrappers.push(page);

        const row = page.get<HTMLButtonElement>('#row').element;
        const close = page.get<HTMLButtonElement>('[aria-label="Clear the selection"]').element;
        row.focus();
        row.dispatchEvent(new FocusEvent('focusout', { bubbles: true, relatedTarget: close }));
        close.focus();
        close.click();
        await nextTick();
        await nextTick();

        expect(document.activeElement).toBe(row);
    });
});
