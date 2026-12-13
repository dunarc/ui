// @vitest-environment jsdom
import { flushPromises, mount } from '@vue/test-utils';
import type { VueWrapper } from '@vue/test-utils';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { defineComponent, h } from 'vue';
import { useXTour, XTour, type XTourStep } from './tour';
import { placeCard } from './tour/place';

const steps: XTourStep[] = [
    { title: 'Welcome to Kola Books', text: 'A quick look around.' },
    { target: '#invoice', title: 'Create an invoice', text: 'Start here when a customer owes you.' },
    { target: '#search', title: 'Find anything', text: 'Invoices, people and settings.' },
];

const wrappers: VueWrapper[] = [];

/** A page with the tour in it, and a button that starts it, as in a real layout. */
function page(props: Record<string, unknown> = {}, slots: Record<string, unknown> = {}) {
    const Page = defineComponent({
        setup() {
            const tour = useXTour();

            return () => [
                h('button', { id: 'start', onClick: () => tour.start((props.id as string) ?? 'welcome') }, 'Take the tour'),
                h('button', { id: 'invoice' }, 'New invoice'),
                h('input', { id: 'search', 'aria-label': 'Search' }),
                h(XTour, { id: 'welcome', steps, ...props }, slots),
            ];
        },
    });
    const wrapper = mount(Page, { attachTo: document.body });

    wrappers.push(wrapper);

    return wrapper;
}

/** The tour alone as the mounted component, with the page's elements beside it, so its props can change. */
function alone(props: Record<string, unknown> = {}) {
    document.body.insertAdjacentHTML('beforeend', '<div id="page"><button id="invoice">New invoice</button><input id="search" aria-label="Search"></div>');
    const wrapper = mount(XTour, { props: { id: 'welcome', steps, ...props }, attachTo: document.body });

    wrappers.push(wrapper);

    return wrapper;
}

const card = () => document.querySelector<HTMLElement>('.x-tour-card');
const title = () => card()?.querySelector('h2')?.textContent;
const button = (text: string) => [...(card()?.querySelectorAll('button') ?? [])].find((element) => element.textContent?.trim() === text);
const press = (key: string, target: Element = document.activeElement ?? document.body) => target.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
/** Lets a step finish: hooks, waiting for its element, scrolling and placing. */
const settle = async () => {
    for (let round = 0; round < 4; round++) {
        await flushPromises();
        await new Promise((resolve) => setTimeout(resolve, 40));
    }
};

beforeAll(() => {
    globalThis.ResizeObserver = class {
        observe() {}
        unobserve() {}
        disconnect() {}
    } as never;
    Element.prototype.scrollIntoView = () => {};
    // jsdom lays nothing out, so every element would count as hidden.
    Element.prototype.getClientRects = () => [{}] as never;
});

afterEach(() => {
    useXTour().stop();
    wrappers.splice(0).forEach((wrapper) => wrapper.unmount());
    document.querySelector('#page')?.remove();
    localStorage.clear();
    sessionStorage.clear();
});

describe('XTour', () => {
    it('starts from a button, walks the steps, and finishes on Done', async () => {
        const wrapper = page();
        const tour = wrapper.findComponent(XTour);

        document.querySelector<HTMLElement>('#start')!.focus();
        document.querySelector<HTMLElement>('#start')!.click();
        await settle();

        expect(title()).toBe('Welcome to Kola Books');
        expect(card()!.textContent).toContain('1 of 3');
        expect(button('Back')).toBeUndefined();
        expect(document.activeElement).toBe(button('Next'));
        expect(document.querySelector('.x-tour [role=status]')!.textContent).toBe('Step 1 of 3: Welcome to Kola Books');
        expect(tour.emitted('start')).toHaveLength(1);

        button('Next')!.click();
        await settle();
        expect(title()).toBe('Create an invoice');
        expect(card()!.getAttribute('role')).toBe('dialog');
        expect(card()!.getAttribute('aria-labelledby')).toBe(card()!.querySelector('h2')!.id);

        button('Back')!.click();
        await settle();
        expect(title()).toBe('Welcome to Kola Books');

        useXTour().go(2);
        await settle();
        expect(title()).toBe('Find anything');
        expect(button('Skip')).toBeUndefined();

        button('Done')!.click();
        await settle();
        expect(card()).toBeNull();
        expect(tour.emitted('finish')).toHaveLength(1);
        expect(tour.emitted('step')!.map(([index]) => index)).toEqual([0, 1, 0, 2]);
        expect(document.activeElement!.id).toBe('start');
    });

    it('emits skip with the step it was on, and once keeps it from starting again until reset', async () => {
        const wrapper = page({ once: true });
        const tour = useXTour();

        expect(tour.start('welcome', 1)).toBe(true);
        await settle();
        button('Skip')!.click();
        await settle();

        expect(wrapper.findComponent(XTour).emitted('skip')).toEqual([[1]]);
        expect(tour.seen('welcome')).toBe(true);
        expect(tour.start('welcome')).toBe(false);
        expect(card()).toBeNull();

        tour.reset('welcome');
        expect(tour.start('welcome')).toBe(true);
        await settle();
        expect(title()).toBe('Welcome to Kola Books');
    });

    it('skips a step whose element never appears, and says so', async () => {
        const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
        const wrapper = page({ steps: [steps[0], { target: '#gone', title: 'Not here' }, steps[2]], timeout: 30 });

        useXTour().start('welcome', 1);
        await settle();

        expect(title()).toBe('Find anything');
        expect(wrapper.findComponent(XTour).emitted('missing')![0]![0]).toBe(1);
        expect(warn).toHaveBeenCalledOnce();
        warn.mockRestore();
    });

    it('waits for an element that appears a moment later', async () => {
        page({ steps: [{ target: '#late', title: 'Late arrival' }] });
        useXTour().start('welcome');
        setTimeout(() => document.body.insertAdjacentHTML('beforeend', '<button id="late">Late</button>'), 30);
        await settle();

        expect(title()).toBe('Late arrival');
        document.querySelector('#late')!.remove();
    });

    it('moves with the arrow keys and ends on Esc, unless it is not dismissible', async () => {
        const wrapper = alone();

        useXTour().start('welcome');
        await settle();
        press('ArrowRight');
        await settle();
        expect(title()).toBe('Create an invoice');
        press('ArrowLeft');
        await settle();
        expect(title()).toBe('Welcome to Kola Books');
        press('Escape');
        await settle();
        expect(card()).toBeNull();
        expect(wrapper.emitted('close')).toHaveLength(1);

        await wrapper.setProps({ dismissible: false });
        useXTour().start('welcome');
        await settle();
        press('Escape');
        await settle();
        expect(card()).not.toBeNull();
        expect(card()!.querySelector('[aria-label="End the tour"]')).toBeNull();
    });

    it('runs before and after hooks, and waits for them', async () => {
        const calls: string[] = [];
        let open: (() => void) | undefined;

        page({
            steps: [
                { title: 'First', after: () => calls.push('after first') },
                {
                    title: 'Menu',
                    before: () => new Promise<void>((resolve) => (open = () => (calls.push('before menu'), resolve()))),
                },
            ],
        });
        useXTour().start('welcome');
        await settle();
        button('Next')!.click();
        await settle();

        expect(title()).toBeUndefined();
        open!();
        await settle();
        expect(calls).toEqual(['after first', 'before menu']);
        expect(title()).toBe('Menu');
    });

    it('waits for a click on the element when the step asks for one', async () => {
        page({ steps: [{ target: '#invoice', title: 'Try it', advanceOn: 'click' }, steps[2]] });
        useXTour().start('welcome');
        await settle();

        expect(button('Next')).toBeUndefined();
        expect(document.querySelector('.x-tour-spotlight rect')).toBeNull();
        document.querySelector<HTMLElement>('#invoice')!.click();
        await settle();
        expect(title()).toBe('Find anything');
    });

    it('keeps presses and focus to itself, so an open menu outside it stays open', async () => {
        const outside = vi.fn();

        page();
        useXTour().start('welcome', 1);
        await settle();
        document.addEventListener('pointerdown', outside);
        document.addEventListener('focusin', outside);
        document.querySelector('.x-tour-spotlight path')!.dispatchEvent(new Event('pointerdown', { bubbles: true, cancelable: true }));
        button('Back')!.focus();
        document.removeEventListener('pointerdown', outside);
        document.removeEventListener('focusin', outside);

        expect(outside).not.toHaveBeenCalled();
    });

    it('uses your own words', async () => {
        page({ labels: { next: 'Weiter', progress: (step: number, total: number) => `Schritt ${step}/${total}` } });
        useXTour().start('welcome');
        await settle();

        expect(button('Weiter')).toBeDefined();
        expect(card()!.textContent).toContain('Schritt 1/3');
    });

    it('fills a step from its slot', async () => {
        page({ steps: [{ id: 'hello', title: 'Hello' }] }, { 'step-hello': ({ index, total }: { index: number; total: number }) => h('p', { class: 'mine' }, `Custom ${index + 1}/${total}`) });
        useXTour().start('welcome');
        await settle();

        expect(card()!.querySelector('.mine')!.textContent).toBe('Custom 1/1');
        expect(card()!.getAttribute('aria-label')).toBe('Hello');
    });

    it('shows the tour once when it sits in two layouts', async () => {
        page();
        page();
        useXTour().start('welcome');
        await settle();

        expect(document.querySelectorAll('.x-tour-card')).toHaveLength(1);
    });

    it('sizes the welcome wider than the cards beside an element, and takes your own widths', async () => {
        const wrapper = alone();

        useXTour().start('welcome');
        await settle();
        expect(card()!.style.width).toBe('30rem');

        button('Next')!.click();
        await settle();
        expect(card()!.style.width).toBe('20rem');

        await wrapper.setProps({ width: 300, steps: [steps[0]!, { ...steps[1]!, width: '24rem' }, steps[2]!] });
        button('Next')!.click();
        await settle();
        expect(card()!.style.width).toBe('300px');

        button('Back')!.click();
        await settle();
        expect(card()!.style.width).toBe('24rem');

        await wrapper.setProps({ centerWidth: '36rem' });
        button('Back')!.click();
        await settle();
        expect(card()!.style.width).toBe('36rem');
    });

    it('blurs the dimmed page when asked, and lightens the dim so the blur shows', async () => {
        const wrapper = alone();
        const blur = () => document.querySelector('.x-tour-blur');
        const dim = () => document.querySelector('.x-tour-spotlight path')!.getAttribute('class');

        useXTour().start('welcome');
        await settle();
        expect(blur()).toBeNull();
        expect(dim()).toContain('fill-black/55');

        await wrapper.setProps({ blur: true });
        expect(blur()).not.toBeNull();
        expect(dim()).toContain('fill-black/40');

        // Nothing is dimmed with spotlight 'none', so nothing blurs either.
        await wrapper.setProps({ spotlight: 'none' });
        expect(blur()).toBeNull();
    });

    it('follows v-model:open', async () => {
        const wrapper = alone({ open: true });

        await settle();
        expect(title()).toBe('Welcome to Kola Books');
        await wrapper.setProps({ open: false });
        await settle();
        expect(card()).toBeNull();
    });
});

describe('Across pages', () => {
    it('picks the tour up from sessionStorage after a full page load', async () => {
        sessionStorage.setItem('x-tour', JSON.stringify({ id: 'welcome', index: 2 }));
        vi.resetModules();
        const fresh = await import('./tour');
        const wrapper = mount(fresh.XTour, { props: { id: 'welcome', steps }, attachTo: document.body });

        document.body.insertAdjacentHTML('beforeend', '<input id="search" aria-label="Search">');
        wrappers.push(wrapper);
        await settle();

        expect(title()).toBe('Find anything');
        fresh.useXTour().stop();
        await settle();
        expect(sessionStorage.getItem('x-tour')).toBeNull();
        document.querySelector('#search')!.remove();
    });

    it('asks the app to go to a step on another page', async () => {
        const navigate = vi.fn(async () => {});

        page({ navigate, steps: [steps[0], { target: '#invoice', page: '/reports', title: 'Reports' }] });
        useXTour().start('welcome');
        await settle();
        button('Next')!.click();
        await settle();

        expect(navigate).toHaveBeenCalledWith('/reports');
        expect(title()).toBe('Reports');
    });
});

describe('placeCard', () => {
    const screen = { width: 1200, height: 800 };
    const size = { width: 320, height: 160 };

    it('goes under the element when there is room, with the arrow at its middle', () => {
        expect(placeCard({ x: 500, y: 100, width: 100, height: 40 }, size, screen)).toEqual({ side: 'bottom', x: 390, y: 154, arrow: 160 });
    });

    it('flips to the top near the bottom of the screen', () => {
        expect(placeCard({ x: 500, y: 700, width: 100, height: 40 }, size, screen).side).toBe('top');
    });

    it('keeps the side asked for when it fits, and stays on screen', () => {
        const placed = placeCard({ x: 1100, y: 300, width: 80, height: 40 }, size, screen, 'left');

        expect(placed.side).toBe('left');
        expect(placed.x).toBe(1100 - 14 - 320);

        const edge = placeCard({ x: 1150, y: 100, width: 40, height: 40 }, size, screen, 'bottom');

        expect(edge.x).toBe(1200 - 320 - 8);
        expect(edge.arrow).toBe(1170 - edge.x);
    });
});
