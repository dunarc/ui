// @vitest-environment jsdom
import { mount } from '@vue/test-utils';
import { MapPin } from '@lucide/vue';
import axe from 'axe-core';
import { describe, expect, it, vi } from 'vitest';
import { h, nextTick } from 'vue';
import { XPersonPreview } from './person-preview';

async function violations(): Promise<string[]> {
    const result = await axe.run(document.body, { rules: { 'color-contrast': { enabled: false }, region: { enabled: false } } });

    return result.violations.map(({ id, nodes }) => `${id}: ${nodes.map((node) => node.html).join(' ')}`);
}

const ada = { name: 'Ada Lovelace', role: 'Engineer', department: 'Research', email: 'ada@example.com', phone: '+2348012345678', presence: 'online' as const };

const show = (props: Record<string, unknown> = {}, slots: Record<string, () => unknown> = {}) =>
    mount(XPersonPreview, { props: { person: ada, ...props }, slots, attachTo: document.body });

const card = () => document.querySelector<HTMLElement>('.x-hover-card');

async function arrowDown(trigger: HTMLElement): Promise<void> {
    trigger.focus();
    trigger.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true, cancelable: true }));
    await vi.waitFor(() => expect(card()).not.toBeNull());
    await new Promise((resolve) => setTimeout(resolve, 20));
}

describe('XPersonPreview', () => {
    it('opens by keyboard and moves focus into the card, with custom details and actions', async () => {
        const wrapper = show({ details: [{ icon: MapPin, text: 'London, 14:20', href: '/map' }] }, { actions: () => h('button', { type: 'button' }, 'Message') });
        const trigger = wrapper.get('button').element as HTMLElement;

        expect(document.getElementById(trigger.getAttribute('aria-describedby')!)?.textContent).toBe('Press Down arrow to reach the details');
        await arrowDown(trigger);

        expect(wrapper.emitted('open')).toHaveLength(1);
        expect(card()?.textContent).toContain('London, 14:20');
        expect(card()?.querySelector('a[href="/map"]')).not.toBeNull();
        expect(document.activeElement?.getAttribute('href')).toBe('mailto:ada@example.com');
        // Reka takes them out of the Tab order; inside the card they are back in it.
        expect([...card()!.querySelectorAll('a, button')].every((element) => !element.hasAttribute('tabindex'))).toBe(true);
        expect(await violations()).toEqual([]);
        wrapper.unmount();
    });

    it('goes back to the name with Shift and Tab from the first link', async () => {
        const wrapper = show();
        const trigger = wrapper.get('button').element as HTMLElement;

        await arrowDown(trigger);
        document.activeElement!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', shiftKey: true, bubbles: true, cancelable: true }));
        await nextTick();

        expect(document.activeElement).toBe(trigger);
        wrapper.unmount();
    });

    it('shows placeholders while loading, and no actions yet', async () => {
        const wrapper = show({ loading: true }, { actions: () => h('button', { type: 'button' }, 'Message') });

        await arrowDown(wrapper.get('button').element as HTMLElement);

        expect(card()?.textContent).toContain('Loading details');
        expect(card()?.querySelectorAll('.x-skeleton')).toHaveLength(2);
        expect(card()?.textContent).not.toContain('ada@example.com');
        expect(card()?.textContent).not.toContain('Message');
        wrapper.unmount();
    });

    it('lets the card slot replace everything in the card', async () => {
        const wrapper = show({ cardClass: 'w-80' }, { card: ({ person }: { person: typeof ada }) => h('p', `${person.name} joined in 2024`) } as never);

        await arrowDown(wrapper.get('button').element as HTMLElement);

        expect(card()?.textContent).toBe('Ada Lovelace joined in 2024');
        expect(card()?.classList).toContain('w-80');
        wrapper.unmount();
    });

    it('gives no keyboard hint when the card has nothing to reach', () => {
        const wrapper = show({ person: { name: 'Ada Lovelace', role: 'Engineer' } });

        expect(wrapper.get('button').attributes('aria-describedby')).toBeUndefined();
        wrapper.unmount();
    });
});
