// @vitest-environment jsdom
import { mount } from '@vue/test-utils';
import axe from 'axe-core';
import { globSync, readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import { h } from 'vue';
import { XButton } from './button';
import { XInput } from './input';
import { cn } from './lib/utils';
import { XLoader, xLoaderVariants } from './loaders';

async function violations(element: Element): Promise<string[]> {
    document.body.replaceChildren(element);
    // jsdom has no layout, so colour contrast is covered by the theme tests instead.
    const result = await axe.run(element, { rules: { 'color-contrast': { enabled: false }, region: { enabled: false } } });

    return result.violations.map((violation) => violation.id);
}

describe('cn', () => {
    it('lets a caller replace theme sizes', () => {
        expect(cn('h-control px-control-x rounded-card', 'h-10 px-2 rounded-none')).toBe('h-10 px-2 rounded-none');
    });
});

describe('focus ring', () => {
    /** The arguments of every cn() call in a file. */
    function cnCalls(source: string): string[] {
        return [...source.matchAll(/\bcn\(/g)].map((match) => {
            let depth = 1;
            let end = match.index + 3;

            while (depth > 0 && end < source.length) {
                depth += source[end] === '(' ? 1 : source[end] === ')' ? -1 : 0;
                end += 1;
            }

            return source.slice(match.index + 3, end - 1);
        });
    }

    it('is never cancelled by outline-none in the same classes', () => {
        const clashes = globSync('registry/x/**/*.{vue,ts}').flatMap((file) =>
            cnCalls(readFileSync(file, 'utf8'))
                .filter((call) => /(^|[\s'"`])outline-none/.test(call) && /focusClass|focus-visible:outline-2/.test(call))
                .map(() => file),
        );

        expect(clashes).toEqual([]);
    });
});

describe('XButton', () => {
    it('keeps its name and blocks clicks while loading', async () => {
        const onClick = vi.fn();
        const wrapper = mount(XButton, { props: { loading: true, loader: 'ring' }, attrs: { onClick }, slots: { default: 'Save' } });

        await wrapper.trigger('click');

        expect(onClick).not.toHaveBeenCalled();
        expect(wrapper.text()).toBe('Save');
        expect(wrapper.attributes('aria-busy')).toBe('true');
        expect(wrapper.attributes('aria-disabled')).toBe('true');
        // Not disabled, so it keeps keyboard focus while the request runs.
        expect(wrapper.attributes('disabled')).toBeUndefined();
        expect(wrapper.find('.x-loader--ring').exists()).toBe(true);
        expect(await violations(wrapper.element)).toEqual([]);
    });

    it('defaults to type button', () => {
        expect(mount(XButton).attributes('type')).toBe('button');
    });

    it('styles a link, and disables it accessibly', () => {
        const wrapper = mount(XButton, {
            props: { asChild: true, disabled: true },
            slots: { default: () => h('a', { href: '/reviews' }, 'Reviews') },
        });

        expect(wrapper.element.tagName).toBe('A');
        expect(wrapper.classes()).toContain('x-button');
        expect(wrapper.attributes()).toMatchObject({ 'aria-disabled': 'true', tabindex: '-1', href: '/reviews' });
        expect(wrapper.attributes('type')).toBeUndefined();
    });

    it('confirms success without changing its width or losing its name', async () => {
        const wrapper = mount(XButton, { props: { success: false }, slots: { default: 'Save changes' } });
        const status = wrapper.get('[role="status"]');

        expect(status.text()).toBe('');
        await wrapper.setProps({ success: true });

        expect(status.text()).toBe('Saved');
        expect(wrapper.attributes()).toHaveProperty('data-success');
        expect(wrapper.classes()).toContain('bg-success');
        expect(wrapper.classes()).not.toContain('bg-primary');
        expect(wrapper.get('.invisible').text()).toBe('Save changes');
        expect(await violations(wrapper.element)).toEqual([]);
    });

    it('does not send its form again while loading', async () => {
        const onSubmit = vi.fn((event: Event) => event.preventDefault());
        const wrapper = mount({ components: { XButton }, template: '<form @submit="onSubmit"><XButton type="submit" loading>Save</XButton></form>', setup: () => ({ onSubmit }) }, { attachTo: document.body });

        await wrapper.get('button').trigger('click');

        expect(onSubmit).not.toHaveBeenCalled();
        wrapper.unmount();
    });

    it('adds no status region unless success is bound', () => {
        expect(mount(XButton, { slots: { default: 'Save' } }).find('[role="status"]').exists()).toBe(false);
    });

    it('lets class override the variant', () => {
        const wrapper = mount(XButton, { props: { class: 'h-20' } });

        expect(wrapper.classes()).toContain('h-20');
        expect(wrapper.classes()).not.toContain('h-control');
    });
});

describe('XInput', () => {
    it('links its label and error to the input', async () => {
        const wrapper = mount(XInput, { props: { label: 'Email', hint: 'Work email', error: 'Enter an email.', required: true } });
        const input = wrapper.get('input');

        expect(wrapper.get('label').attributes('for')).toBe(input.attributes('id'));
        expect(wrapper.get(`[id="${input.attributes('aria-describedby')}"]`).text()).toBe('Enter an email.');
        expect(input.attributes('aria-invalid')).toBe('true');
        expect(wrapper.text()).not.toContain('Work email');
        expect(await violations(wrapper.element)).toEqual([]);
    });

    it('shows a status word at the end, with room for it, and the spinner in its place while loading', async () => {
        const wrapper = mount(XInput, { props: { label: 'Team address', modelValue: 'northwind-labs', status: { label: 'Available' } } });
        const status = wrapper.get('[role=status]');

        expect(status.text()).toBe('Available');
        expect(status.classes()).toContain('text-success-ink');
        expect(wrapper.get('input').attributes('style')).toContain('padding-right');
        expect(await violations(wrapper.element)).toEqual([]);

        await wrapper.setProps({ status: { label: 'Taken', tone: 'danger' } });
        expect(wrapper.get('[role=status]').classes()).toContain('text-destructive-ink');

        await wrapper.setProps({ loading: true });
        expect(wrapper.find('[role=status]').exists()).toBe(false);
        expect(wrapper.get('input').attributes('aria-busy')).toBe('true');
    });

    it('updates v-model and passes listeners to the input', async () => {
        const onBlur = vi.fn();
        const wrapper = mount(XInput, { props: { modelValue: '' }, attrs: { onBlur, name: 'email', 'aria-label': 'Email' } });

        await wrapper.get('input').setValue('a@b.co');
        await wrapper.get('input').trigger('blur');

        expect(wrapper.emitted('update:modelValue')).toEqual([['a@b.co']]);
        expect(onBlur).toHaveBeenCalledOnce();
        expect(wrapper.get('input').attributes('name')).toBe('email');
    });

    it('reveals a password with a button reachable by keyboard', async () => {
        const wrapper = mount(XInput, { props: { label: 'Password', type: 'password', modelValue: 'secret' } });
        const button = wrapper.get('button');

        expect(button.attributes('tabindex')).toBeUndefined();
        await button.trigger('click');

        expect(wrapper.get('input').attributes('type')).toBe('text');
        expect(button.attributes('aria-label')).toBe('Hide password');
    });

    it('marks an optional field, and shows a prefix and suffix around the value', async () => {
        const wrapper = mount(XInput, { props: { label: 'Website', optional: true, prefix: 'https://', suffix: '.com', modelValue: 'example' } });

        expect(wrapper.get('label').text()).toBe('Website(optional)');
        expect(wrapper.text()).toContain('https://');
        expect(wrapper.text()).toContain('.com');
        expect(wrapper.get('input').element.value).toBe('example');
        expect(wrapper.get('input').classes()).toEqual(expect.arrayContaining(['rounded-s-none', 'rounded-e-none']));
        expect(await violations(wrapper.element)).toEqual([]);
    });

    it('clears with a button that only shows when there is something to clear', async () => {
        const wrapper = mount(XInput, { props: { label: 'Search', clearable: true, modelValue: 'blue' }, attachTo: document.body });

        await wrapper.get('button[aria-label="Clear"]').trigger('click');

        expect(wrapper.emitted('update:modelValue')).toEqual([['']]);
        expect(wrapper.emitted('clear')).toHaveLength(1);
        expect(document.activeElement).toBe(wrapper.get('input').element);

        await wrapper.setProps({ modelValue: '' });
        expect(wrapper.find('button[aria-label="Clear"]').exists()).toBe(false);
        wrapper.unmount();
    });

    it('counts characters next to the hint, and reads the count with the hint', async () => {
        const wrapper = mount(XInput, { props: { label: 'Short name', hint: 'Shown on invoices.', counter: true, modelValue: 'Northwind' }, attrs: { maxlength: '20' } });
        const ids = wrapper.get('input').attributes('aria-describedby')!.split(' ');

        expect(ids).toHaveLength(2);
        expect(wrapper.get(`[id="${ids[1]}"]`).text()).toBe('9 / 20 characters');
        expect(wrapper.get('input').attributes('maxlength')).toBe('20');
        expect(await violations(wrapper.element)).toEqual([]);
    });

    it('shows a lock when read only and a spinner while loading', async () => {
        const wrapper = mount(XInput, { props: { label: 'Customer ID', readonly: true, clearable: true, modelValue: 'CUS-1042' } });

        expect(wrapper.get('input').attributes('readonly')).toBeDefined();
        expect(wrapper.find('.dunarc-icon-lock').exists()).toBe(true);
        expect(wrapper.find('button[aria-label="Clear"]').exists()).toBe(false);

        await wrapper.setProps({ readonly: false, loading: true });
        expect(wrapper.get('input').attributes('aria-busy')).toBe('true');
        expect(wrapper.find('.animate-spin').exists()).toBe(true);
    });

    it('changes height with size', () => {
        expect(mount(XInput, { props: { size: 'sm', 'aria-label': 'Small' } }).get('input').classes()).toContain('h-control-sm');
        expect(mount(XInput, { props: { size: 'lg', 'aria-label': 'Large' } }).get('input').classes()).toContain('h-control-lg');
    });
});

describe('XLoader', () => {
    it.each(xLoaderVariants)('renders %s', (variant) => {
        expect(mount(XLoader, { props: { variant } }).findAll('i').length).toBeGreaterThan(0);
    });

    it('is announced only when labelled', () => {
        expect(mount(XLoader, { props: { label: 'Loading' } }).attributes('role')).toBe('status');
        expect(mount(XLoader).attributes('aria-hidden')).toBe('true');
    });
});
