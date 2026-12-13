// @vitest-environment jsdom
import { flushPromises, mount } from '@vue/test-utils';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { h, nextTick } from 'vue';
import { XAssetGallery } from './asset-gallery';
import { XBeam } from './beam';
import { XChatAttachments } from './chat-attachments';
import { useXConfetti } from './confetti';
import { XGlare } from './glare';
import { XHighlighter } from './highlighter';
import { XImageZoom } from './image-zoom';
import { XMediaPicker } from './media-picker';
import { defineXConfig } from './lib/define-config';
import { motionOf, motionSpring, motionTime } from './lib/motion';
import { XNumberTicker } from './number-ticker';
import { XShimmerText } from './shimmer-text';
import { XSpinningText } from './spinning-text';
import { revealTheme, XThemeToggle } from './theme-toggle';
import { XTypingText } from './typing-text';

const confetti = vi.hoisted(() => Object.assign(vi.fn(), { shapeFromText: vi.fn(({ text }: { text: string }) => `shape:${text}`) }));
vi.mock('canvas-confetti', () => ({ default: confetti }));

const rough = vi.hoisted(() => {
    const annotation = { show: vi.fn(), remove: vi.fn(), isShowing: () => true, color: '' };

    return { annotation, annotate: vi.fn(() => annotation) };
});
vi.mock('rough-notation', () => ({ annotate: rough.annotate }));

/** A wrapper that sets the motion the way base.css would, since the tests run without the stylesheet. */
function within(motion: 'none' | 'subtle' | 'full', extra = ''): HTMLElement {
    const wrapper = document.createElement('div');
    wrapper.setAttribute('style', `--x-motion: ${motion}; ${extra}`);
    document.body.append(wrapper);

    return wrapper;
}

afterEach(() => {
    document.body.innerHTML = '';
    vi.useRealTimers();
});

describe('motion setting', () => {
    it('is subtle unless the config says otherwise', () => {
        expect(defineXConfig({}).motion).toBe('subtle');
        expect(defineXConfig({ motion: 'none' }).motion).toBe('none');
    });

    it('is put on the page for base.css', () => {
        expect(document.documentElement.dataset.motion).toBe('subtle');
    });

    it('is read from the element, with its timings', () => {
        const element = within('full', '--x-motion-duration-slow: 0.42s; --x-motion-spring-duration: 700ms; --x-motion-bounce: 0.35');

        expect(motionOf(element)).toBe('full');
        expect(motionOf(within('none'))).toBe('none');
        expect(motionOf(within('anything' as 'subtle'))).toBe('subtle');
        expect(motionTime(element, 'duration-slow')).toBe(420);
        expect(motionSpring(element)).toEqual({ type: 'spring', visualDuration: 0.42, bounce: 0.35 });
    });
});

describe('XNumberTicker', () => {
    it('is plain text until the value changes, then rolls each digit', async () => {
        const wrapper = mount(XNumberTicker, { props: { value: 1250, format: { style: 'currency', currency: 'USD' }, locale: 'en-US' }, attachTo: within('subtle') });

        expect(wrapper.text()).toBe('$1,250.00');
        expect(wrapper.find('[aria-hidden]').exists()).toBe(false);

        await wrapper.setProps({ value: 1300 });
        await flushPromises();

        expect(wrapper.get('.sr-only').text()).toBe('$1,300.00');
        // The thousands column sits on 1, the hundreds on 3.
        const columns = wrapper.findAll('[aria-hidden] .absolute');
        expect(columns.map((column) => column.attributes('style'))).toEqual(['translate: 0px -10%;', 'translate: 0px -30%;', ...Array(4).fill('translate: 0px 0%;')]);
    });

    it('just changes the text with motion off', async () => {
        const wrapper = mount(XNumberTicker, { props: { value: 4 }, attachTo: within('none') });

        await wrapper.setProps({ value: 5 });
        await flushPromises();

        expect(wrapper.text()).toBe('5');
        expect(wrapper.find('[aria-hidden]').exists()).toBe(false);
    });
});

describe('revealTheme', () => {
    afterEach(() => {
        delete (document as Partial<Document>).startViewTransition;
    });

    function fakeTransitions() {
        const animate = vi.fn();
        document.documentElement.animate = animate;
        document.startViewTransition = vi.fn((change) => {
            (change as () => void)();

            return { ready: Promise.resolve(), finished: Promise.resolve(), updateCallbackDone: Promise.resolve(), skipTransition: () => {} } as unknown as ViewTransition;
        }) as unknown as Document['startViewTransition'];

        return animate;
    }

    it('switches at once without view transitions, with motion off, or when asked', () => {
        const change = vi.fn();

        revealTheme(change, null, 'circle');
        const animate = fakeTransitions();
        revealTheme(change, within('none'), 'circle');
        revealTheme(change, within('subtle'), 'none');

        expect(change).toHaveBeenCalledTimes(3);
        expect(document.startViewTransition).not.toHaveBeenCalled();
        expect(animate).not.toHaveBeenCalled();
    });

    it('slides the new colours in from the left, and spreads a circle from the button', async () => {
        const animate = fakeTransitions();
        const origin = within('subtle', '--x-motion-duration-slow: 400ms');

        revealTheme(() => {}, origin, 'slide');
        revealTheme(() => {}, origin, 'circle');
        await flushPromises();

        expect(animate.mock.calls[0]).toEqual([{ clipPath: ['inset(0 100% 0 0)', 'inset(0 0 0 0)'] }, expect.objectContaining({ duration: 400, pseudoElement: '::view-transition-new(root)' })]);
        expect(animate.mock.calls[1]![0].clipPath[0]).toMatch(/^circle\(0px at /);
        expect(document.documentElement.dataset.themeReveal).toBeUndefined();
    });
});

describe('XThemeToggle', () => {
    it('can be one button that offers the other mode', async () => {
        window.matchMedia = vi.fn().mockReturnValue({ matches: false, addEventListener: () => {}, removeEventListener: () => {} });
        document.documentElement.classList.remove('dark');
        const wrapper = mount(XThemeToggle, { props: { variant: 'button', reveal: 'none' }, attachTo: document.body });

        expect(wrapper.attributes('aria-label')).toBe('Use dark mode');
        await wrapper.trigger('click');
        await nextTick();

        expect(document.documentElement.classList.contains('dark')).toBe(true);
        expect(wrapper.attributes('aria-label')).toBe('Use light mode');
        wrapper.unmount();
        document.documentElement.classList.remove('dark');
    });
});

describe('effects', () => {
    it('gives the zoom the pointer that was asked for', () => {
        const zoom = (props: object) => mount(XImageZoom, { props: { src: '/a.jpg', ...props } }).classes();

        expect(zoom({})).toContain('cursor-zoom-in');
        expect(zoom({ cursor: 'crosshair' })).toContain('cursor-crosshair');
        expect(zoom({ cursor: 'default' }).some((name) => name.startsWith('cursor-'))).toBe(false);
    });

    it('zooms gallery pictures only when asked', () => {
        const items = [{ id: 1, name: 'Lake.png', url: '/lake.png' }];
        const zoom = (props: object) => mount(XAssetGallery, { props: { items, ...props } }).get('.x-image-zoom');

        expect(zoom({}).classes()).not.toContain('cursor-zoom-in');
        expect(zoom({ zoom: true }).classes()).toContain('cursor-zoom-in');
    });

    it('zooms picker and attachment pictures only when asked', () => {
        const media = (props: object) => mount(XMediaPicker, { props: { items: [{ id: 1, name: 'Lake', url: '/lake.png' }], ...props } }).findComponent(XImageZoom).props();
        const attachment = (props: object) => mount(XChatAttachments, { props: { files: [{ filename: 'lake.png', mediaType: 'image/png', url: '/lake.png' }], openable: true, ...props } }).get('.x-image-zoom');

        expect(media({}).disabled).toBe(true);
        expect(media({ zoom: 1.5 })).toMatchObject({ disabled: false, zoom: 1.5 });
        expect(attachment({}).classes()).not.toContain('cursor-zoom-in');
        expect(attachment({ zoom: true }).classes()).toContain('cursor-zoom-in');
    });

    it('shimmers only while active', () => {
        const shimmer = (active: boolean) => mount(XShimmerText, { props: { active }, slots: { default: () => h('b', 'Thinking') } });

        expect(shimmer(true).classes()).toContain('x-shimmer-text--glint');
        expect(shimmer(false).classes()).not.toContain('x-shimmer-text--glint');
        expect(shimmer(false).text()).toBe('Thinking');
    });

    it('has shiny and gradient text, with their own width, colours and speed', () => {
        const shiny = mount(XShimmerText, { props: { variant: 'shiny', shineWidth: 80, speed: 2 } });
        const gradient = mount(XShimmerText, { props: { variant: 'gradient', colorFrom: 'red', colorTo: 'blue' } });

        expect(shiny.classes()).toContain('x-shimmer-text--shiny');
        expect(shiny.attributes('style')).toContain('--x-shimmer-width: 80px');
        expect(shiny.attributes('style')).toContain('--x-shimmer-speed: 2');
        expect(gradient.attributes('style')).toContain('--x-shimmer-from: red; --x-shimmer-to: blue');
    });

    it('lights the glare in the text colour, and plays it once when asked', () => {
        const glare = mount(XGlare, { props: { opacity: 0.4, size: 300 } });

        expect(glare.attributes('style')).toContain('--x-glare-color: color-mix(in srgb, currentColor 40%, transparent)');
        expect(glare.attributes('style')).toContain('--x-glare-size: 300%');
        expect(glare.classes()).not.toContain('x-glare--once');
        expect(mount(XGlare, { props: { playOnce: true } }).classes()).toContain('x-glare--once');
    });

    it('types letter by letter, and shows the whole text with motion off', async () => {
        vi.useFakeTimers();
        const typing = mount(XTypingText, { props: { text: 'Hello', speed: 10 }, attachTo: within('subtle') });

        expect(typing.get('[aria-hidden]').text()).toBe('');
        expect(typing.get('.sr-only').text()).toBe('Hello');
        await vi.runAllTimersAsync();
        expect(typing.get('[aria-hidden]').text()).toBe('Hello');
        expect(typing.emitted('done')).toHaveLength(1);

        const still = mount(XTypingText, { props: { text: 'Hello' }, attachTo: within('none') });
        await nextTick();
        expect(still.get('[aria-hidden]').text()).toBe('Hello');
        expect(still.emitted('done')).toHaveLength(1);
    });
});

describe('useXConfetti', () => {
    afterEach(() => {
        confetti.mockClear();
        document.documentElement.style.removeProperty('--x-motion');
    });

    it('throws emoji as shapes, at twice the size', async () => {
        window.matchMedia = vi.fn().mockReturnValue({ matches: false });
        await useXConfetti().fire({ emoji: ['🎉', '🥳'] });

        expect(confetti).toHaveBeenCalledWith(expect.objectContaining({ shapes: ['shape:🎉', 'shape:🥳'], scalar: 2, flat: true }));
        expect(confetti.mock.calls[0]![0]).not.toHaveProperty('emoji');
    });

    it('keeps firing for the time asked, from both sides', async () => {
        window.matchMedia = vi.fn().mockReturnValue({ matches: false });
        vi.useFakeTimers();
        const done = useXConfetti().sideCannons(0.1);
        await vi.advanceTimersByTimeAsync(200);
        await done;

        const angles = confetti.mock.calls.map(([options]) => options.angle);
        expect(angles.length).toBeGreaterThan(4);
        expect(new Set(angles)).toEqual(new Set([60, 120]));
    });

    it('fires nothing with motion off', async () => {
        window.matchMedia = vi.fn().mockReturnValue({ matches: false });
        document.documentElement.style.setProperty('--x-motion', 'none');
        const { fire, fireworks } = useXConfetti();

        await fire();
        await fireworks(1);

        expect(confetti).not.toHaveBeenCalled();
    });
});

describe('XBeam', () => {
    /** A box with two ends 100 pixels apart, as the browser would measure them. */
    function diagram(motion: 'subtle' | 'none') {
        const box = within(motion);
        const [from, to] = [0, 100].map((left) => {
            const end = document.createElement('span');
            end.getBoundingClientRect = () => ({ left, top: 0, width: 20, height: 20 }) as DOMRect;
            box.append(end);

            return end;
        });
        box.getBoundingClientRect = () => ({ left: 0, top: 0, width: 200, height: 50 }) as DOMRect;

        return { box, from, to };
    }

    beforeEach(() => {
        globalThis.ResizeObserver = globalThis.IntersectionObserver = class {
            observe() {}
            disconnect() {}
        } as never;
    });

    it('draws from the middle of one end to the other, with offsets and a bend', async () => {
        const { box, from, to } = diagram('subtle');
        const beam = mount(XBeam, { props: { container: box, from, to, curvature: 20, startYOffset: 10, endXOffset: -5 }, attachTo: box });
        await nextTick();

        // The bend starts level with the start, 20 pixels up from it.
        expect(beam.find('path').attributes('d')).toBe('M 10,20 Q 57.5,0 105,10');
        await beam.setProps({ straight: true });
        // A straight line bends around its middle instead.
        expect(beam.find('path').attributes('d')).toBe('M 10,20 Q 57.5,-5 105,10');
        await beam.setProps({ curvature: 0 });
        expect(beam.find('path').attributes('d')).toBe('M 10,20 Q 57.5,15 105,10');
        expect(beam.find('stop').attributes('stop-color')).toBe('var(--chart-2)');
        beam.unmount();
    });

    it('leaves the line still with motion off', async () => {
        const frames = vi.spyOn(window, 'requestAnimationFrame');
        const { box, from, to } = diagram('none');
        const beam = mount(XBeam, { props: { container: box, from, to }, attachTo: box });
        await nextTick();

        expect(beam.find('path').attributes('d')).toBe('M 10,10 Q 60,10 110,10');
        expect(frames).not.toHaveBeenCalled();
        beam.unmount();
        frames.mockRestore();
    });
});

describe('XSpinningText', () => {
    it('spreads the letters evenly round the ring, and reads the words once', () => {
        const ring = mount(XSpinningText, { props: { text: 'abc', radius: 4 }, slots: { default: () => h('b', 'Go') } });
        const letters = ring.findAll('[aria-hidden] > span');

        expect(ring.get('.sr-only').text()).toBe('abc');
        // Three letters and a space at the end, a quarter of a turn apart.
        expect(letters.map((letter) => letter.attributes('style')!.match(/rotate\(([\d.]+)deg\)/)![1])).toEqual(['0', '90', '180', '270']);
        expect(ring.attributes('style')).toContain('--x-spin-radius: 4');
        expect(ring.get('b').text()).toBe('Go');
    });
});

describe('XHighlighter', () => {
    afterEach(() => {
        rough.annotate.mockClear();
        rough.annotation.show.mockClear();
    });

    it('draws the chosen mark with room around it, and takes it away when hidden', async () => {
        vi.useFakeTimers();
        const marker = mount(XHighlighter, { props: { action: 'circle', delay: 300 }, slots: { default: 'important' }, attachTo: within('subtle') });

        expect(rough.annotate).toHaveBeenCalledWith(expect.any(HTMLElement), expect.objectContaining({ type: 'circle', padding: 8, animate: true }));
        expect(rough.annotation.show).not.toHaveBeenCalled();
        vi.advanceTimersByTime(300);
        expect(rough.annotation.show).toHaveBeenCalled();

        await marker.setProps({ show: false });
        expect(rough.annotation.remove).toHaveBeenCalled();
    });

    it('draws at once with motion off', () => {
        mount(XHighlighter, { slots: { default: 'important' }, attachTo: within('none') });

        expect(rough.annotate).toHaveBeenCalledWith(expect.any(HTMLElement), expect.objectContaining({ type: 'highlight', padding: 2, animate: false }));
    });
});
