// @vitest-environment jsdom
import { flushPromises, mount, type VueWrapper } from '@vue/test-utils';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { XTabs } from './tabs';
import { XWizard, XWizardSteps } from './wizard';

let mounted: VueWrapper[] = [];

function show(...args: Parameters<typeof mount>): VueWrapper {
    const wrapper = mount(args[0], { ...args[1], attachTo: document.body }) as VueWrapper;
    mounted.push(wrapper);

    return wrapper;
}

const buttonNamed = (text: string) => [...document.querySelectorAll('button')].find((element) => element.textContent!.trim() === text)!;

beforeAll(() => {
    globalThis.ResizeObserver = class {
        observe() {}
        unobserve() {}
        disconnect() {}
    };
    window.matchMedia = vi.fn().mockReturnValue({ matches: false, addEventListener: () => {}, removeEventListener: () => {} });
});

afterEach(async () => {
    mounted.forEach((wrapper) => wrapper.unmount());
    mounted = [];
    await flushPromises();
    document.body.replaceChildren();
});

describe('XTabs', () => {
    const items = [
        { value: 'profile', label: 'Profile' },
        { value: 'payouts', label: 'Payouts', disabled: true, hint: 'Add a bank account first' },
    ];

    it('stands in a column when vertical', async () => {
        const wrapper = show(XTabs, { props: { items, label: 'Settings', orientation: 'vertical' } });
        await flushPromises();

        expect(wrapper.get('[role="tablist"]').attributes('aria-orientation')).toBe('vertical');
    });

    it('fills a count with a colour when it has a tone', async () => {
        const counted = [
            { value: 'all', label: 'Everything', count: 64 },
            { value: 'mentions', label: 'Mentions of you', count: 2, countTone: 'primary' as const },
        ];
        const wrapper = show(XTabs, { props: { items: counted, label: 'Activity views' } });
        await flushPromises();

        const [plain, filled] = wrapper.findAll('[role="tab"] > span');
        expect(plain!.classes()).not.toContain('rounded-full');
        expect(filled!.text()).toBe('2');
        expect(filled!.classes()).toEqual(expect.arrayContaining(['rounded-full', 'bg-primary']));
    });

    it('is horizontal by default', async () => {
        const wrapper = show(XTabs, { props: { items, label: 'Settings' } });
        await flushPromises();

        expect(wrapper.get('[role="tablist"]').attributes('aria-orientation')).toBe('horizontal');
    });

    it('links a hint to its tab, so screen readers hear why it is disabled', async () => {
        const wrapper = show(XTabs, { props: { items, label: 'Shop' } });
        await flushPromises();

        const tab = wrapper.findAll('[role="tab"]').find((element) => element.text() === 'Payouts')!;
        const hint = document.getElementById(tab.attributes('aria-describedby')!);

        expect(tab.attributes('disabled')).toBeDefined();
        expect(hint?.textContent).toBe('Add a bank account first');
        expect(wrapper.findAll('[role="tab"]')[0]!.attributes('aria-describedby')).toBeUndefined();
    });
});

describe('XWizard', () => {
    const steps = [
        { value: 'company', title: 'Company' },
        { value: 'team', title: 'Team', optional: true },
        { value: 'plan', title: 'Plan' },
    ];

    it('shows numbered circles, with a check on finished steps', async () => {
        const wrapper = show(XWizard, { props: { steps, modelValue: 'company', indicator: 'numbers', 'onUpdate:modelValue': (value: string) => wrapper.setProps({ modelValue: value }) } });
        await wrapper.get('form').trigger('submit');
        await flushPromises();

        const list = wrapper.get('ol[aria-label="Steps"]');
        const items = list.findAll('li');

        expect(items).toHaveLength(3);
        expect(items[0]!.find('[aria-label="done"]').exists()).toBe(true);
        expect(items[1]!.attributes('aria-current')).toBe('step');
        expect(items[2]!.text()).toContain('3');
        expect(list.find('.border-t-2').exists()).toBe(false);
    });

    it('lists the steps down the side when vertical', () => {
        const wrapper = show(XWizard, { props: { steps, orientation: 'vertical' } });

        expect(wrapper.get('form').classes()).toContain('md:flex-row');
        expect(wrapper.get('ol[aria-label="Steps"]').classes()).toContain('flex-col');
    });

    it('skips an optional step without checking it', async () => {
        const beforeNext = vi.fn().mockReturnValue(false);
        const wrapper = show(XWizard, { props: { steps, modelValue: 'team', beforeNext, 'onUpdate:modelValue': (value: string) => wrapper.setProps({ modelValue: value }) } });

        expect(buttonNamed('Skip')).toBeDefined();
        buttonNamed('Skip').click();
        await flushPromises();

        expect(beforeNext).not.toHaveBeenCalled();
        expect(wrapper.emitted('skip')![0]).toEqual([steps[1]]);
        expect(wrapper.get('h2').text()).toBe('Plan');
        expect(document.activeElement).toBe(wrapper.get('h2').element);
        // The last step has nothing to skip to.
        expect(buttonNamed('Skip')).toBeUndefined();
    });

    it('has no Skip button on a step that is not optional', () => {
        show(XWizard, { props: { steps, modelValue: 'company', skipLabel: 'Later' } });

        expect(buttonNamed('Later')).toBeUndefined();
    });

    it('marks a step with a problem in words, and keeps later steps finished', async () => {
        const wrapper = show(XWizard, { props: { steps, modelValue: 'plan', 'onUpdate:modelValue': (value: string) => wrapper.setProps({ modelValue: value }) } });

        await wrapper.setProps({ steps: steps.map((step) => ({ ...step, invalid: step.value === 'company' })), modelValue: 'company' });

        const items = wrapper.get('ol[aria-label="Steps"]').findAll('li');

        expect(items[0]!.text()).toContain('Has a problem');
        expect(items[0]!.find('.text-destructive-ink').exists()).toBe(true);
        expect(items[1]!.find('[aria-label="done"]').exists()).toBe(true);
        expect(wrapper.text()).toContain('Step 1 of 3 · Has a problem');
    });
});

describe('XWizardSteps', () => {
    const steps = [
        { value: 'upload', title: 'Upload' },
        { value: 'match', title: 'Match columns' },
        { value: 'preview', title: 'Preview' },
        { value: 'done', title: 'Done' },
    ];

    it('marks the current step, checks the ones before it, and numbers the rest', () => {
        const wrapper = show(XWizardSteps, { props: { steps, current: 'preview' } });
        const items = wrapper.findAll('li:not([aria-hidden])');

        expect(items.map((item) => item.attributes('aria-current'))).toEqual([undefined, undefined, 'step', undefined]);
        expect(items[0]!.find('[aria-label="done"]').exists()).toBe(true);
        expect(items[3]!.text()).toBe('4 Done');
        expect(wrapper.findAll('button')).toHaveLength(0);
    });

    it('checks every step once complete, and sends done steps when they can be clicked', async () => {
        const onSelect = vi.fn();
        const done = show(XWizardSteps, { props: { steps, current: 'done', complete: true } });
        expect(done.findAll('[aria-label="done"]')).toHaveLength(4);
        expect(done.find('[aria-current]').exists()).toBe(false);

        const back = show(XWizardSteps, { props: { steps, current: 'preview', clickable: true, onSelect } });
        expect(back.findAll('button').map((button) => button.text())).toEqual(['Upload', 'Match columns']);
        await back.findAll('button')[1]!.trigger('click');
        expect(onSelect).toHaveBeenCalledWith(steps[1]);
    });
});
