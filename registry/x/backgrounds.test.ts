// @vitest-environment jsdom
import { mount } from '@vue/test-utils';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { defineComponent, h, nextTick, ref } from 'vue';
import { XDotGrid } from './dot-grid';
import { XFlickerGrid } from './flicker-grid';
import { XGlyphField } from './glyph-field';
import { XHorizonGrid } from './horizon-grid';
import { XHoverGrid } from './hover-grid';
import { useBackgroundLoop, useBackgroundPointer } from './lib/background';
import { defineXConfig } from './lib/define-config';
import { XLineGrid } from './line-grid';
import { XPulseGrid } from './pulse-grid';
import { XStarSwarm } from './star-swarm';
import { XStarfield } from './starfield';
import { XStripes } from './stripes';

const motion = vi.hoisted(() => ({ value: 'subtle' }));

vi.mock('./lib/motion', async (original) => ({ ...(await original<object>()), motionOf: () => motion.value }));

beforeAll(() => {
    globalThis.ResizeObserver = globalThis.IntersectionObserver = class {
        observe() {}
        unobserve() {}
        disconnect() {}
    } as never;
    // jsdom has no canvas, so the canvas backgrounds draw nothing and must not fail.
    HTMLCanvasElement.prototype.getContext = (() => null) as never;
});

afterEach(() => {
    motion.value = 'subtle';
    vi.restoreAllMocks();
    document.body.innerHTML = '';
});

const backgrounds = { XDotGrid, XLineGrid, XStripes, XPulseGrid, XHorizonGrid, XHoverGrid, XFlickerGrid, XStarSwarm, XStarfield, XGlyphField };

describe('backgrounds', () => {
    it.each(Object.entries(backgrounds))('%s is a hidden layer behind the content that never takes a click', (_, component) => {
        const wrapper = mount(component, { props: { class: 'text-primary' }, attachTo: document.body });

        expect(wrapper.attributes('aria-hidden')).toBe('true');
        expect(wrapper.classes()).toEqual(expect.arrayContaining(['pointer-events-none', 'absolute', 'inset-0', '-z-10', 'overflow-hidden', 'text-primary']));
        wrapper.unmount();
    });

    it('fades where it is asked to', () => {
        expect(mount(XDotGrid).classes().join(' ')).not.toContain('mask-image');
        expect(mount(XDotGrid, { props: { fade: 'center' } }).classes().join(' ')).toContain('radial-gradient');
        expect(mount(XStripes, { props: { fade: 'top' } }).classes().join(' ')).toContain('linear-gradient(to_bottom');
    });

    it.each(Object.entries(backgrounds))('%s can clear a soft area in the middle for what sits on top', (_, component) => {
        const plain = mount(component, { attachTo: document.body });
        const cleared = mount(component, { props: { scrim: true }, attachTo: document.body });

        expect(plain.classes().join(' ')).not.toContain('after:bg-');
        expect(cleared.classes().join(' ')).toContain('after:bg-[radial-gradient(ellipse_35%_50%_at_center,var(--color-background)_55%,transparent_100%)]');
        plain.unmount();
        cleared.unmount();
    });

    it('fills the squares it is given', () => {
        const rects = mount(XLineGrid, { props: { size: 20, squares: [[2, 3]] } }).findAll('rect');

        expect(rects).toHaveLength(2);
        expect(rects[1]!.attributes()).toMatchObject({ x: '40', y: '60' });
    });

    it('leans the stripes either way', () => {
        expect(mount(XStripes).find('pattern').attributes('patternTransform')).toBe('rotate(-45)');
        expect(mount(XStripes, { props: { direction: 'right' } }).find('pattern').attributes('patternTransform')).toBe('rotate(45)');
    });
});

describe('the drawing loop', () => {
    function loop(frame: (seconds: number, still: boolean) => void) {
        return mount(
            defineComponent({
                setup() {
                    const root = ref<HTMLElement>();

                    useBackgroundLoop(root, frame);

                    return () => h('div', { ref: root });
                },
            }),
            { attachTo: document.body },
        );
    }

    it('runs on every screen refresh while motion is on', () => {
        const refresh = vi.spyOn(window, 'requestAnimationFrame').mockImplementation(() => 1);
        const frame = vi.fn();

        loop(frame).unmount();

        expect(refresh).toHaveBeenCalled();
        expect(frame).not.toHaveBeenCalledWith(0, true);
    });

    it('draws one still frame with motion set to none', () => {
        motion.value = 'none';
        const refresh = vi.spyOn(window, 'requestAnimationFrame').mockImplementation(() => 1);
        const frame = vi.fn();

        loop(frame).unmount();

        expect(refresh).not.toHaveBeenCalled();
        expect(frame).toHaveBeenCalledExactlyOnceWith(0, true);
    });

    it('stops and draws a still frame when the tab is hidden', () => {
        vi.spyOn(window, 'requestAnimationFrame').mockImplementation(() => 1);
        const hidden = vi.spyOn(document, 'hidden', 'get').mockReturnValue(true);
        const frame = vi.fn();
        const wrapper = loop(frame);

        expect(frame).toHaveBeenCalledWith(0, true);
        hidden.mockReturnValue(false);
        wrapper.unmount();
    });
});

describe('the pointer', () => {
    it('is followed over the content on top, and a press is passed on', async () => {
        const press = vi.fn();
        let pointer: ReturnType<typeof useBackgroundPointer> | undefined;

        mount(
            defineComponent({
                setup() {
                    const root = ref<HTMLElement>();

                    pointer = useBackgroundPointer(root, press);

                    return () => h('section', [h('div', { ref: root }), h('button', 'Start for free')]);
                },
            }),
            { attachTo: document.body },
        );

        const button = document.querySelector('button')!;

        button.dispatchEvent(new MouseEvent('pointermove', { clientX: 30, clientY: 40, bubbles: true }));
        await nextTick();
        expect(pointer).toMatchObject({ x: 30, y: 40, inside: true, moved: true });

        button.dispatchEvent(new MouseEvent('pointerdown', { clientX: 12, clientY: 8, bubbles: true }));
        expect(press).toHaveBeenCalledWith(12, 8);

        document.querySelector('section')!.dispatchEvent(new MouseEvent('pointerleave'));
        expect(pointer!.inside).toBe(false);
    });
});

describe('config', () => {
    afterEach(() => {
        vi.doUnmock('@/components/x/config');
        vi.resetModules();
    });

    it('sets the defaults for every background, and a prop still wins', async () => {
        vi.resetModules();
        vi.doMock('@/components/x/config', () => ({
            xConfig: defineXConfig({ components: { stripes: { gap: 20, direction: 'right' }, lineGrid: { squares: [[1, 1]] }, dotGrid: { fade: 'edges' } } }),
        }));
        const { XStripes: Stripes } = await import('./stripes');
        const { XLineGrid: LineGrid } = await import('./line-grid');
        const { XDotGrid: DotGrid } = await import('./dot-grid');

        expect(mount(Stripes).find('pattern').attributes()).toMatchObject({ width: '20', patternTransform: 'rotate(45)' });
        expect(mount(Stripes, { props: { gap: 8 } }).find('pattern').attributes('width')).toBe('8');
        expect(mount(LineGrid).findAll('rect')).toHaveLength(2);
        expect(mount(DotGrid).classes().join(' ')).toContain('mask-composite');
    });
});
