// @vitest-environment jsdom
import { mount } from '@vue/test-utils';
import axe from 'axe-core';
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

describe('XButton', () => {
    it('keeps its name and blocks clicks while loading', async () => {
        const onClick = vi.fn();
        const wrapper = mount(XButton, { props: { loading: true, loader: 'ring' }, attrs: { onClick }, slots: { default: 'Save' } });

        await wrapper.trigger('click');

        expect(onClick).not.toHaveBeenCalled();
        expect(wrapper.text()).toBe('Save');
        expect(wrapper.attributes('aria-busy')).toBe('true');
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
