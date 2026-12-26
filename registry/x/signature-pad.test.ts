// @vitest-environment jsdom
import { mount } from '@vue/test-utils';
import axe from 'axe-core';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { signatureToFile, XSignaturePad } from './signature-pad';
import { inkPath } from './signature-pad/ink';
import type { XInkPoint } from './signature-pad/types';

const show = (props: Record<string, unknown> = {}) => mount(XSignaturePad, { props: { format: 'svg', ...props }, attachTo: document.body });
type Pad = ReturnType<typeof show>;
const value = (pad: Pad) => (pad.emitted('update:modelValue')?.at(-1)?.[0] ?? '') as string;

async function sign(pad: Pad, from = 0) {
    const surface = pad.get('.cursor-crosshair');
    const at = (clientX: number, clientY: number) => ({ clientX, clientY, button: 0, isPrimary: true });

    await surface.trigger('pointerdown', at(from, 10));
    await surface.trigger('pointermove', at(from + 20, 40));
    await surface.trigger('pointermove', at(from + 60, 20));
    await surface.trigger('pointerup', at(from + 60, 20));
}

beforeAll(() => {
    globalThis.ResizeObserver = class {
        observe() {}
        unobserve() {}
        disconnect() {}
    };
    HTMLElement.prototype.setPointerCapture = () => {};
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue({ left: 0, top: 0, width: 640, height: 230 } as DOMRect);
    // jsdom can't draw. The browser tests cover the PNG.
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
});

afterEach(() => document.body.replaceChildren());

describe('inkPath', () => {
    /** The height of a flat stroke, halfway along. */
    const thickness = (milliseconds: number) => {
        const points = Array.from({ length: 21 }, (_, index): XInkPoint => [index * 10, 0, index * milliseconds]);
        const numbers = [...inkPath(points, 4).matchAll(/Q100 (-?[\d.]+)/g)].map((match) => Math.abs(Number(match[1])));

        return numbers[0]! + numbers[1]!;
    };

    it('gets thinner as the pen speeds up', () => {
        expect(thickness(3)).toBeLessThan(thickness(20));
    });

    it('draws a dot for a tap, and nothing for nothing', () => {
        expect(inkPath([[5, 5, 0]], 4)).toContain('a2 2');
        expect(inkPath([], 4)).toBe('');
    });
});

describe('XSignaturePad', () => {
    it('gives a picture after each stroke, takes one back, and clears', async () => {
        const pad = show({ label: 'Signature' });

        expect(pad.text()).toContain('Sign here');
        await sign(pad);
        const first = value(pad);

        expect(first).toMatch(/^data:image\/svg\+xml,/);
        expect(pad.text()).not.toContain('Sign here');

        await sign(pad, 200);
        expect(value(pad)).not.toBe(first);
        await pad.get('[aria-label="Undo the last stroke"]').trigger('click');
        expect(value(pad)).toBe(first);

        await pad.get('[aria-label=Clear]').trigger('click');
        expect(value(pad)).toBe('');
        pad.unmount();
    });

    it('draws in the chosen ink', async () => {
        const pad = show();

        await sign(pad);
        await pad.get('[aria-label=Blue]').trigger('click');
        expect(decodeURIComponent(value(pad))).toContain('fill="#1d4ed8"');
        pad.unmount();
    });

    it('starts again when the value is emptied from outside', async () => {
        const pad = show({ modelValue: '', 'onUpdate:modelValue': (next: string) => pad.setProps({ modelValue: next }) });

        await sign(pad);
        expect(pad.findAll('svg path[fill]')).not.toHaveLength(0);
        await pad.setProps({ modelValue: '' });
        expect(pad.text()).toContain('Sign here');
        pad.unmount();
    });

    it('fills in the typed name, which follows the signer until it is changed', async () => {
        const pad = show({ signer: 'Amara' });

        await pad.findAll('button').find((item) => item.text() === 'Type')!.trigger('click');

        const input = pad.get<HTMLInputElement>('input[type=text]');

        expect(input.element.value).toBe('Amara');
        await pad.setProps({ signer: 'Amara Okafor' });
        expect(input.element.value).toBe('Amara Okafor');
        await input.setValue('A. Okafor');
        await pad.setProps({ signer: 'Kwame' });
        expect(input.element.value).toBe('A. Okafor');
        pad.unmount();
    });

    it('only shows a signature that is read only', async () => {
        const pad = show({ readonly: true, modelValue: '/signature.svg', signer: 'Amara Okafor', signedAt: '2026-12-26' });

        expect(pad.get('img').attributes('src')).toBe('/signature.svg');
        expect(pad.text()).toContain('Signed by Amara Okafor');
        expect(pad.findAll('button')).toHaveLength(0);
        pad.unmount();
    });

    it('puts the value in a hidden input', async () => {
        const pad = show({ name: 'signature' });

        await sign(pad);
        expect(pad.get<HTMLInputElement>('input[type=hidden]').element.value).toBe(value(pad));
        pad.unmount();
    });

    it('turns into a file', async () => {
        const drawn = signatureToFile('data:image/svg+xml,%3Csvg%2F%3E', 'contract');
        const png = signatureToFile('data:image/png;base64,AQID');

        expect([drawn.name, drawn.type, drawn.size]).toEqual(['contract.svg', 'image/svg+xml', 6]);
        expect([png.name, png.type, png.size]).toEqual(['signature.png', 'image/png', 3]);
    });

    it('has no accessibility errors', async () => {
        for (const props of [{ label: 'Signature', error: 'Sign first.', required: true }, {}, { readonly: true, modelValue: '/signature.svg', signer: 'Amara' }]) {
            const pad = show(props);
            const { violations } = await axe.run(pad.element, { rules: { 'color-contrast': { enabled: false } } });

            expect(violations.map(({ id }) => id)).toEqual([]);
            pad.unmount();
        }
    });
});
