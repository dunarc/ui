// @vitest-environment jsdom
import { flushPromises, mount, type VueWrapper } from '@vue/test-utils';
import axe from 'axe-core';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { nextTick } from 'vue';
import { XChatPrompt } from './chat-prompt';
import { drawMarks, XImageMarkup, type XMark } from './image-markup';
import { lineWidthFor, outlineFor } from './image-markup/draw';

let mounted: VueWrapper[] = [];

function show(...args: Parameters<typeof mount>): VueWrapper {
    const wrapper = mount(args[0], { ...args[1], attachTo: document.body }) as VueWrapper;
    mounted.push(wrapper);

    return wrapper;
}

const button = (label: string) => [...document.querySelectorAll('button')].find((element) => (element.getAttribute('aria-label') ?? element.textContent)!.trim() === label);

beforeAll(() => {
    globalThis.ResizeObserver = class {
        observe() {}
        unobserve() {}
        disconnect() {}
    };
    window.matchMedia = vi.fn().mockReturnValue({ matches: false, addEventListener: () => {}, removeEventListener: () => {} });
    URL.createObjectURL = vi.fn(() => 'blob:picture');
    URL.revokeObjectURL = vi.fn();
});

afterEach(async () => {
    mounted.forEach((wrapper) => wrapper.unmount());
    mounted = [];
    await flushPromises();
    document.body.replaceChildren();
});

describe('drawMarks', () => {
    it('draws each kind of mark, with lines that grow with the picture', () => {
        const calls: string[] = [];
        const context = new Proxy({} as Record<string, unknown>, {
            get: (target, key: string) => (key in target ? target[key] : (...args: unknown[]) => calls.push(`${key}(${args.map((value) => Math.round(Number(value)) || value).join(',')})`)),
            set: (target, key: string, value) => ((target[key] = value), true),
        });
        const marks: XMark[] = [
            { type: 'pen', color: '#ef4444', points: [[10, 10], [20, 20], [30, 10]] },
            { type: 'arrow', color: '#ef4444', from: [0, 0], to: [100, 0] },
            { type: 'box', color: '#3b82f6', from: [50, 60], to: [10, 20] },
            { type: 'circle', color: '#3b82f6', from: [0, 0], to: [40, 20] },
            { type: 'text', color: '#ffffff', at: [5, 5], text: 'Should be $4,100' },
        ];

        drawMarks(context as unknown as CanvasRenderingContext2D, marks, 1500, 900);

        expect(calls).toContain('strokeRect(10,20,40,40)');
        expect(calls).toContain('ellipse(20,10,20,10,0,0,6)');
        expect(calls).toContain('fillText(Should be $4,100,5,5)');
        expect(calls.filter((call) => call.startsWith('quadraticCurveTo'))).toHaveLength(1);
        expect(lineWidthFor(1500, 900)).toBe(6);
        expect(lineWidthFor(300, 200)).toBe(3);
        expect(outlineFor('#ffffff')).toBe('#0d0d0d');
        expect(outlineFor('#ef4444')).toBe('#ffffff');
    });
});

describe('XImageMarkup', () => {
    it('offers the tools and colours, with nothing to undo yet', async () => {
        show(XImageMarkup, { props: { open: true, image: '/dashboard.png' } });
        await flushPromises();

        expect(document.querySelector('[role=dialog]')!.textContent).toContain('Mark up the picture');
        expect(document.querySelector('[role=dialog]')!.textContent).toContain('dashboard.png');
        expect(button('Pen')!.getAttribute('aria-pressed')).toBe('true');
        expect(button('Red')!.getAttribute('aria-pressed')).toBe('true');
        expect((button('Undo') as HTMLButtonElement).disabled).toBe(true);

        button('Arrow')!.click();
        await nextTick();
        expect(button('Arrow')!.getAttribute('aria-pressed')).toBe('true');
        expect(button('Pen')!.getAttribute('aria-pressed')).toBe('false');

        const { violations } = await axe.run(document.body, { rules: { 'color-contrast': { enabled: false }, region: { enabled: false } } });
        expect(violations.map(({ id }) => id)).toEqual([]);
    });

    it('only shows the picture when it is read only', async () => {
        show(XImageMarkup, { props: { open: true, readonly: true, image: 'https://example.com/files/receipt%201187.jpg?v=2' } });
        await flushPromises();

        expect(document.querySelector('[role=dialog] h2')!.textContent).toBe('receipt 1187.jpg');
        expect(button('Pen')).toBeUndefined();
        expect(document.querySelector('canvas')).toBeNull();
        expect(document.querySelector('img')!.hasAttribute('crossorigin')).toBe(false);
    });
});

describe('XChatPrompt with pictures', () => {
    it('opens a picture to mark up, then sends the marked one', async () => {
        const picture = new File(['png'], 'dashboard.png', { type: 'image/png' });
        const wrapper = show(XChatPrompt, { props: { voice: false, files: [picture], 'onUpdate:files': (files: File[]) => wrapper.setProps({ files }) } });

        const open = [...document.querySelectorAll('button')].find((element) => element.textContent!.startsWith('Mark up dashboard.png'))!;

        expect(open.textContent).toBe('Mark up dashboard.png3 B');
        open.click();
        await flushPromises();
        expect(document.querySelector('[role=dialog]')).not.toBeNull();

        const marked = new File(['marked'], 'dashboard.png', { type: 'image/png' });
        const marks: XMark[] = [{ type: 'box', color: '#ef4444', from: [0, 0], to: [40, 40] }];

        wrapper.findComponent(XImageMarkup).vm.$emit('done', marked, marks);
        await flushPromises();

        expect((wrapper.props() as { files: File[] }).files).toEqual([marked]);
        expect(wrapper.text()).toContain('Marked up');
        // Opening it again starts from the original picture and the same marks.
        expect(wrapper.findComponent(XImageMarkup).props('image')).toBe(picture);
        expect(wrapper.findComponent(XImageMarkup).props('marks')).toEqual(marks);
    });
});
