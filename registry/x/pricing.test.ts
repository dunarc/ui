// @vitest-environment jsdom
import { flushPromises, mount } from '@vue/test-utils';
import type { VueWrapper } from '@vue/test-utils';
import { afterEach, describe, expect, it } from 'vitest';
import { formatPrice, monthlyPrice, XPlanCards, XPlanCompare, XPlanPeriod, yearlySaving, type XPlan } from './pricing';

const wrappers: VueWrapper[] = [];

const plans: XPlan[] = [
    { id: 'starter', name: 'Starter', price: { month: 0, year: 0 }, summary: 'Up to 3 members', unavailable: 'Remove 5 members first', features: ['5 projects', { text: 'Milestones', included: false }] },
    { id: 'pro', name: 'Pro', price: { month: 2900, year: 28800 }, perSeat: true, features: ['Milestones'] },
    { id: 'business', name: 'Business', price: { month: 5400, year: 52800 }, perSeat: true },
];

function cards(props: Record<string, unknown> = {}) {
    const wrapper = mount(XPlanCards, { props: { plans, ...props } });
    wrappers.push(wrapper);

    return wrapper;
}

const card = (wrapper: VueWrapper, name: string) => wrapper.findAll('section').find((each) => each.get('h3').text().startsWith(name))!;

afterEach(() => {
    wrappers.splice(0).forEach((wrapper) => wrapper.unmount());
});

describe('prices', () => {
    it('formats minor units without .00 on whole amounts', () => {
        expect(formatPrice(2900, 'USD')).toBe('$29');
        expect(formatPrice(2450, 'USD')).toBe('$24.50');
        expect(formatPrice(1500000, 'NGN')).toBe('₦15,000');
        expect(formatPrice(500, 'JPY')).toBe('¥500');
    });

    it('spreads a yearly price over the months and works out the saving', () => {
        expect(monthlyPrice(plans[1]!, 'year')).toBe(2400);
        expect(monthlyPrice(plans[1]!, 'month')).toBe(2900);
        expect(monthlyPrice({ id: 'x', name: 'X' }, 'year')).toBeUndefined();
        // Pro saves 17% and Business 18%: the most is shown.
        expect(yearlySaving(plans)).toBe(18);
        expect(yearlySaving([plans[0]!])).toBe(0);
    });
});

describe('XPlanCards', () => {
    it('marks the current plan and names each button by what it does', () => {
        const wrapper = cards({ period: 'year', seats: 10, current: { plan: 'pro', period: 'year' } });

        const pro = card(wrapper, 'Pro');
        expect(pro.attributes('data-current')).toBeDefined();
        expect(pro.get('h3').text()).toBe('Pro Current plan');
        expect(pro.text()).toContain('$24 per seat a month, paid yearly');
        expect(pro.text()).toContain('$2,880 a year for 10 seats instead of $3,480');
        expect(pro.get('button').text()).toBe('Your plan');
        expect(pro.get('button').attributes('disabled')).toBeDefined();

        const business = card(wrapper, 'Business');
        expect(business.get('button').text()).toBe('Upgrade to Business');
        expect(business.text()).toContain('$5,280 a year for 10 seats');

        const starter = card(wrapper, 'Starter');
        expect(starter.text()).toContain('$0 free, for good');
        expect(starter.text()).toContain('Up to 3 members');
        expect(starter.get('button').text()).toBe('Move to Starter');
        expect(starter.get('button').attributes('disabled')).toBeDefined();
        expect(starter.text()).toContain('Remove 5 members first');
        expect(starter.findAll('li')[1]!.text()).toBe('Not included: Milestones');
    });

    it('offers to switch the period on the current plan', async () => {
        const wrapper = cards({ period: 'month', seats: 10, current: { plan: 'pro', period: 'year' } });
        const pro = card(wrapper, 'Pro');

        expect(pro.get('h3').text()).toBe('Pro');
        expect(pro.text()).toContain('$29 per seat a month');
        expect(pro.text()).not.toContain('paid yearly');
        expect(pro.text()).toContain('$290 a month for 10 seats');

        const button = pro.get('button');
        expect(button.text()).toBe('Switch to monthly');
        await button.trigger('click');
        expect(wrapper.emitted('choose')).toEqual([[plans[1], 'month']]);
    });

    it('leaves the seats out of the total for one seat', () => {
        const wrapper = cards({ period: 'year', seats: 1 });

        expect(wrapper.text()).toContain('$288 a year');
        expect(wrapper.text()).not.toContain('1 seats');
    });

    it('turns the current plan back on when it has its own action, such as a change of seats', async () => {
        const wrapper = cards({
            plans: [plans[0]!, { ...plans[1]!, action: 'Change to 12 seats' }, plans[2]!],
            seats: 12,
            current: { plan: 'pro', period: 'year' },
        });
        const button = card(wrapper, 'Pro').get('button');

        expect(card(wrapper, 'Pro').get('h3').text()).toBe('Pro Current plan');
        expect(button.text()).toBe('Change to 12 seats');
        expect(button.attributes('disabled')).toBeUndefined();
        await button.trigger('click');
        expect(wrapper.emitted('choose')![0]![1]).toBe('year');
    });

    it('says Choose without a current plan, links with an href, and takes new words', () => {
        const wrapper = cards({
            plans: [{ ...plans[1]!, href: '/register?plan=pro', featured: true, badge: 'Most popular' }, { id: 'custom', name: 'Company', priceText: 'Custom', action: 'Talk to us' }],
            labels: { choose: 'Start with {plan}' },
        });

        const pro = card(wrapper, 'Pro');
        expect(pro.get('h3').text()).toBe('Pro Most popular');
        expect(pro.get('a').attributes('href')).toBe('/register?plan=pro');
        expect(pro.get('a').text()).toBe('Start with Pro');

        const company = card(wrapper, 'Company');
        expect(company.text()).toContain('Custom');
        expect(company.get('button').text()).toBe('Talk to us');
    });

    it('shows a spinner on the plan being changed to', () => {
        const wrapper = cards({ current: { plan: 'pro', period: 'year' }, busy: 'business' });

        expect(card(wrapper, 'Business').get('button').attributes('aria-busy')).toBe('true');
    });
});

describe('XPlanCompare', () => {
    it('is a table with groups, ticks, dashes and a tinted column', () => {
        const wrapper = mount(XPlanCompare, {
            props: {
                plans: [
                    { id: 'starter', name: 'Starter' },
                    { id: 'pro', name: 'Pro' },
                ],
                groups: [{ label: 'Projects', rows: [{ label: 'Milestones', hint: 'Per project', values: { starter: false, pro: true } }, { label: 'Storage', values: { starter: '2 GB', pro: '15 GB' } }] }],
                highlight: 'pro',
            },
        });
        wrappers.push(wrapper);

        expect(wrapper.get('[role="region"]').attributes('aria-label')).toBe('Compare plans');
        expect(wrapper.get('caption').text()).toBe('Compare plans');
        expect(wrapper.findAll('thead th').map((cell) => cell.text())).toEqual(['Feature', 'Starter', 'Pro']);
        expect(wrapper.get('th[scope="rowgroup"]').text()).toBe('Projects');

        const rows = wrapper.findAll('tbody tr').slice(1);
        expect(rows[0]!.get('th[scope="row"]').text()).toBe('Milestones Per project');
        expect(rows[0]!.findAll('td').map((cell) => cell.text())).toEqual(['Not included', 'Included']);
        expect(rows[1]!.findAll('td').map((cell) => cell.text())).toEqual(['2 GB', '15 GB']);
        expect(rows[1]!.findAll('td')[1]!.classes().some((name) => name.startsWith('bg-primary'))).toBe(true);
    });
});

describe('XPlanPeriod', () => {
    it('switches between monthly and yearly and says what yearly saves', async () => {
        const wrapper: VueWrapper = mount(XPlanPeriod, {
            props: { plans, modelValue: 'year', 'onUpdate:modelValue': (value: string) => wrapper.setProps({ modelValue: value }) },
            attachTo: document.body,
        });
        wrappers.push(wrapper);

        const radios = wrapper.findAll('[role="radio"]');
        expect(wrapper.get('[role="radiogroup"]').attributes('aria-label')).toBe('How often to pay');
        expect(radios.map((radio) => radio.text())).toEqual(['Monthly', 'Yearly Save up to 18%']);
        expect(radios[1]!.attributes('aria-checked')).toBe('true');

        await radios[0]!.trigger('click');
        await flushPromises();
        expect((wrapper.props() as { modelValue: string }).modelValue).toBe('month');
    });
});
