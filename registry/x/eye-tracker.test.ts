// @vitest-environment jsdom
import { flushPromises, mount } from '@vue/test-utils';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { XEyeTracker } from './eye-tracker';
import { XPassword } from './password';

beforeEach(() => {
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue({ left: 0, top: 0, width: 100, height: 100 } as DOMRect);
    // jsdom has no canvas.
    HTMLCanvasElement.prototype.getContext = () => null;
    vi.stubGlobal('requestAnimationFrame', (run: () => void) => (run(), 1));
});

afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    document.body.replaceChildren();
});

const show = (props: Record<string, unknown> = {}) => mount(XEyeTracker, { props, attachTo: document.body });
const mood = (eyes: ReturnType<typeof show>) => eyes.attributes('data-mood');
const gaze = (eyes: ReturnType<typeof show>) => eyes.get('g').attributes('style') ?? '';

function point(clientX: number, clientY: number) {
    window.dispatchEvent(Object.assign(new Event('pointermove'), { clientX, clientY }));

    return flushPromises();
}

describe('XEyeTracker', () => {
    it('looks at the pointer, unless follow is off', async () => {
        const eyes = show();
        const still = show({ follow: false });

        await point(1050, 50);
        expect(gaze(eyes)).toContain('translate(15px');
        expect(gaze(still)).not.toContain('15px');
        eyes.unmount();
        still.unmount();
    });

    it('shuts its eyes for a password, and peeks when it is shown', async () => {
        const eyes = show();
        const field = mount(XPassword, { attachTo: document.body });

        field.get('input').element.focus();
        await flushPromises();
        expect(mood(eyes)).toBe('shut');

        await field.get('[aria-label="Show password"]').trigger('click');
        await flushPromises();
        expect(mood(eyes)).toBe('peek');

        field.get('input').element.blur();
        await flushPromises();
        expect(mood(eyes)).toBe('open');
        field.unmount();
        eyes.unmount();
    });

    it('keeps its eyes shut while the Show button has the keyboard', async () => {
        const eyes = show();
        const field = mount(XPassword, { attachTo: document.body });

        field.get('input').element.focus();
        field.get<HTMLButtonElement>('[aria-label="Show password"]').element.focus();
        await flushPromises();
        expect(mood(eyes)).toBe('shut');
        field.unmount();
        eyes.unmount();
    });

    it('takes a mood, and leaves the fields alone when asked', async () => {
        const eyes = show({ mood: 'happy' });
        const blind = show({ fields: false });
        const input = document.body.appendChild(Object.assign(document.createElement('input'), { type: 'password' }));

        input.focus();
        await flushPromises();
        expect(mood(eyes)).toBe('happy');
        expect(mood(blind)).toBe('open');
        eyes.unmount();
        blind.unmount();
    });

    it('is hidden from screen readers without a label', () => {
        expect(show().attributes('aria-hidden')).toBe('true');
        expect(show({ label: 'Our mascot' }).attributes()).toMatchObject({ role: 'img', 'aria-label': 'Our mascot' });
    });
});
