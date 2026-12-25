// @vitest-environment jsdom
import { DOMWrapper, flushPromises, mount } from '@vue/test-utils';
import axe from 'axe-core';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { defineComponent, h, ref } from 'vue';
import type { Component } from 'vue';
import { completionFor, highlightParts, XAutocomplete } from './autocomplete';
import { XAvatar } from './avatar';
import { XAvatarField } from './avatar-field';
import { XCheckbox } from './checkbox';
import { XColorPicker } from './color-picker';
import { readColor, writeColor } from './color-picker/colors';
import { searchOptions } from './combobox';
import { countryOptions } from './countries';
import { XCountrySelect } from './country-select';
import { XDatePicker } from './date-picker';
import { formatValue } from './date-picker/dates';
import { XDialog } from './dialog';
import { filePickerKey, XFilePicker, matchesAccept } from './file-picker';
import { XInput } from './input';
import { XMaskInput } from './mask-input';
import { applyMask, parseMask } from './mask-input/mask';
import { XMediaPicker } from './media-picker';
import { XMoneyInput } from './money-input';
import { currencyDigits, formatTyped, fromMinor, toMinor } from './money-input/money';
import { XNumberField } from './number-field';
import { XOtpInput } from './otp-input';
import { generatePassword, passwordRequirements, passwordRulesAttribute, passwordStrength, XPassword } from './password';
import { XPhoneInput, isPhoneValid } from './phone-input';
import { XProgress } from './progress';
import { XRadioCards } from './radio-cards';
import { XRadioGroup } from './radio-group';
import { XSelect } from './select';
import { XSelectButton } from './select-button';
import { XSlider } from './slider';
import { XSwitch } from './switch';
import { formatMarkdown, XTextarea } from './textarea';
import { XUserSelect } from './user-select';
import { XValueStepper } from './value-stepper';

const options = [
    { value: 'a', label: 'Abuja' },
    { value: 'l', label: 'Lagos', keywords: 'Eko' },
    { value: 'k', label: 'Kano', disabled: true },
];

beforeAll(() => {
    // Layout features that jsdom does not have.
    globalThis.ResizeObserver = class {
        observe() {}
        unobserve() {}
        disconnect() {}
    };
    Element.prototype.scrollIntoView = () => {};
    Element.prototype.hasPointerCapture = () => false;
});

afterEach(() => document.body.replaceChildren());

/** Mounts with a working v-model, and returns the live value. */
function field<T>(component: Component, initial: T, props: Record<string, unknown> = {}) {
    const value = ref(initial) as { value: T };
    const wrapper = mount(
        defineComponent(() => () => h(component, { ...props, modelValue: value.value, 'onUpdate:modelValue': (next: T) => (value.value = next) })),
        { attachTo: document.body },
    );

    return { value, wrapper };
}

async function violations(): Promise<string[]> {
    const result = await axe.run(document.body, {
        rules: { 'color-contrast': { enabled: false }, region: { enabled: false }, 'aria-hidden-focus': { enabled: false } },
    });

    return result.violations.map((violation) => `${violation.id}: ${violation.nodes.map((node) => node.html).join(' ')}`);
}

const listOptions = () => [...document.querySelectorAll<HTMLElement>('[role=option]')];

async function choose(label: string): Promise<void> {
    listOptions().find((option) => option.textContent!.includes(label))!.click();
    await flushPromises();
}

describe('accessibility', () => {
    const common = { label: 'City', error: 'Choose one.', required: true };

    it.each<[string, Component, Record<string, unknown>]>([
        ['XTextarea', XTextarea, common],
        ['XCheckbox', XCheckbox, common],
        ['XSwitch', XSwitch, { label: 'Emails', hint: 'Daily' }],
        ['XRadioGroup', XRadioGroup, { ...common, options }],
        ['XRadioCards', XRadioCards, { ...common, options }],
        ['XSelectButton', XSelectButton, { ...common, options }],
        ['XNumberField', XNumberField, common],
        ['XOtpInput', XOtpInput, common],
        ['XSelect', XSelect, { ...common, options, clearable: true, modelValue: 'a' }],
        ['XSelect chips', XSelect, { ...common, options, multiple: true, display: 'chips', modelValue: ['a', 'l'] }],
        ['XCountrySelect', XCountrySelect, { ...common, modelValue: 'NG' }],
        ['XUserSelect', XUserSelect, { ...common, options, modelValue: 'a' }],
        ['XPhoneInput', XPhoneInput, common],
        ['XMoneyInput', XMoneyInput, common],
        ['XMaskInput', XMaskInput, { ...common, mask: '99/99', modelValue: '12/3' }],
        ['XSlider', XSlider, { label: 'Volume', error: 'Too loud.', modelValue: 20 }],
        ['XSlider range', XSlider, { label: 'Price', hint: 'In dollars', modelValue: [20, 60] }],
        ['XDatePicker', XDatePicker, { ...common, clearable: true, modelValue: '2026-12-06' }],
        ['XFilePicker', XFilePicker, { ...common, modelValue: [new File(['a'], 'a.pdf')], existing: [{ id: 1, name: 'b.pdf' }] }],
        ['XMediaPicker', XMediaPicker, { ...common, items: [{ id: 1, name: 'Front', url: null }] }],
        ['XMediaPicker logo', XMediaPicker, { ...common, variant: 'logo' }],
        ['XAvatarField', XAvatarField, { name: 'Ada Lovelace', src: '/ada.jpg', error: 'Too large.' }],
        ['XAvatar', XAvatar, { name: 'Ada Lovelace' }],
        ['XProgress', XProgress, { value: 40, label: 'Uploading' }],
        ['XProgress as a ring', XProgress, { value: 40, label: 'Uploading', variant: 'ring' }],
        ['XProgress as blocks', XProgress, { value: 8, max: 10, label: 'Seats used', variant: 'blocks' }],
        ['XValueStepper', XValueStepper, { value: 'December' }],
        ['XPassword', XPassword, { ...common, rules: { min: 12, numbers: true }, strength: true, generate: true, modelValue: 'harbour' }],
        ['XPassword repeat', XPassword, { label: 'Repeat password', match: 'Harbour7!', modelValue: 'Harbour7!' }],
        ['XAutocomplete', XAutocomplete, { ...common, options: ['Lagos', 'Lahore'], modelValue: 'La' }],
        ['XAutocomplete chips', XAutocomplete, { ...common, options: ['Lagos'], multiple: true, modelValue: ['Lagos', 'Accra'] }],
        ['XAutocomplete inline', XAutocomplete, { ...common, options: ['ada@gmail.com'], inline: true, modelValue: 'ada@g' }],
    ])('%s has no violations', async (_name, component, props) => {
        const wrapper = mount(component, { props, attachTo: document.body });

        expect(await violations()).toEqual([]);
        wrapper.unmount();
    });
});

describe('XSelect', () => {
    it('picks one option, closes, and clears to null', async () => {
        const { value, wrapper } = field<string | null>(XSelect, null, { label: 'City', options, clearable: true });

        await wrapper.get('[role=combobox]').trigger('click');
        await flushPromises();
        expect(await violations()).toEqual([]);
        await choose('Lagos');

        expect(value.value).toBe('l');
        expect(wrapper.get('[role=combobox]').attributes('aria-expanded')).toBe('false');
        await wrapper.get('[aria-label="Clear City"]').trigger('click');
        expect(value.value).toBeNull();
        wrapper.unmount();
    });

    it('keeps the choice when it is picked again', async () => {
        const { value, wrapper } = field<string | null>(XSelect, 'l', { label: 'City', options });

        await wrapper.get('[role=combobox]').trigger('click');
        await flushPromises();
        await choose('Lagos');

        expect(value.value).toBe('l');
        expect(wrapper.get('[role=combobox]').attributes('aria-expanded')).toBe('false');
        wrapper.unmount();
    });

    it('toggles several, stays open, and removes a chip', async () => {
        const { value, wrapper } = field<string[]>(XSelect, [], { label: 'City', options, multiple: true, display: 'chips' });

        await wrapper.get('[role=combobox]').trigger('click');
        await flushPromises();
        await choose('Abuja');
        await choose('Lagos');

        expect(value.value).toEqual(['a', 'l']);
        expect(wrapper.get('[role=combobox]').attributes('aria-expanded')).toBe('true');
        await wrapper.get('[aria-label="Remove Abuja"]').trigger('click');
        expect(value.value).toEqual(['l']);
        wrapper.unmount();
    });

    it('shows several people as chips with their pictures', async () => {
        const people = [
            { value: 'z', label: 'Zainab Musa' },
            { value: 'k', label: 'Kofi Mensah' },
        ];
        const { value, wrapper } = field<string[]>(XUserSelect, ['z', 'k'], { label: 'Members', options: people, multiple: true });
        const chips = wrapper.findAll('span.h-6.rounded-full');

        expect(chips.map((chip) => chip.find('.x-avatar').text())).toEqual(['ZM', 'KM']);
        expect(chips.map((chip) => chip.text())).toEqual(['ZMZainab Musa', 'KMKofi Mensah']);
        await wrapper.get('[aria-label="Remove Kofi Mensah"]').trigger('click');
        expect(value.value).toEqual(['z']);
        wrapper.unmount();
    });

    it('filters by label and keyword', async () => {
        const { wrapper } = field<string | null>(XSelect, null, { label: 'City', options, filter: true });

        await wrapper.get('[role=combobox]').trigger('click');
        await flushPromises();

        const search = document.querySelector<HTMLInputElement>('[role=searchbox]')!;
        search.value = 'eko';
        search.dispatchEvent(new Event('input', { bubbles: true }));
        await flushPromises();

        expect(listOptions().map((option) => option.textContent!.trim())).toEqual(['Lagos']);
        expect(await violations()).toEqual([]);
        wrapper.unmount();
    });

    it('ignores accents and puts the best match first', () => {
        const list = [
            { value: 'x', label: 'North Côte' },
            { value: 'CI', label: 'Côte d’Ivoire' },
        ];

        expect(searchOptions(list, 'cote').map((option) => option.value)).toEqual(['CI', 'x']);
    });
});

describe('XSelectButton', () => {
    it('handles booleans and does not switch off by default', async () => {
        const { value, wrapper } = field<boolean | null>(XSelectButton, false, {
            'aria-label': 'Active',
            options: [{ value: true, label: 'Yes' }, { value: false, label: 'No' }],
        });
        const [yes, no] = wrapper.findAll('button');

        await no!.trigger('click');
        expect(value.value).toBe(false);
        await yes!.trigger('click');
        expect(value.value).toBe(true);
    });

    it('shows a count after the label', () => {
        const { wrapper } = field<string>(XSelectButton, 'all', {
            'aria-label': 'Show',
            options: [{ value: 'all', label: 'All', count: 18 }, { value: 'files', label: 'Files', count: 0 }, { value: 'mine', label: 'Mine' }],
        });

        expect(wrapper.findAll('button').map((button) => button.text())).toEqual(['All18', 'Files0', 'Mine']);
    });
});

describe('XProgress', () => {
    it('fills the bar with its own colour in place of the tone', () => {
        const wrapper = mount(XProgress, { props: { value: 13, max: 18, color: '#00a888', label: 'Mobile app v2' } });
        const bar = wrapper.get('.x-progress > *');

        expect(bar.attributes('style')).toContain('background: rgb(0, 168, 136)');
        expect(bar.classes()).not.toContain('bg-primary');
        wrapper.unmount();
    });

    it('draws one block for each unit, filled up to the value', () => {
        const wrapper = mount(XProgress, { props: { value: 8, max: 10, label: 'Seats used', variant: 'blocks' } });
        const blocks = wrapper.findAll('.x-progress > span');

        expect(blocks).toHaveLength(10);
        expect(blocks.filter((block) => block.classes().includes('bg-primary-ink'))).toHaveLength(8);
        expect(blocks.filter((block) => block.classes().includes('bg-border-strong'))).toHaveLength(2);
        wrapper.unmount();
    });
});

describe('countries', () => {
    it('lists the project country first, and no organisations', () => {
        const codes = countryOptions.map((option) => option.value);

        expect(codes[0]).toBe('US');
        expect(codes).toContain('NG');
        expect(codes).not.toContain('EU');
        expect(codes.length).toBeGreaterThan(240);
    });
});

describe('XPhoneInput', () => {
    it('gives E.164 as you type', async () => {
        const { value, wrapper } = field<string>(XPhoneInput, '', { label: 'Phone' });

        await wrapper.get('input[type=tel]').setValue('2025550123');

        expect(value.value).toBe('+12025550123');
        expect(wrapper.get<HTMLInputElement>('input[type=tel]').element.value).toBe('(202) 555-0123');
    });

    it.each(['+2348012345678', '2348012345678'])('reads a stored %s without changing it', (stored) => {
        const { value, wrapper } = field<string>(XPhoneInput, stored, { label: 'Phone' });

        expect(wrapper.get('[role=combobox]').text()).toContain('+234');
        expect(wrapper.get<HTMLInputElement>('input[type=tel]').element.value.replace(/\s/g, '')).toContain('8012345678');
        expect(value.value).toBe(stored);
    });

    it('switches country for a pasted international number, and empties cleanly', async () => {
        const { value, wrapper } = field<string>(XPhoneInput, '', { label: 'Phone' });
        const input = wrapper.get('input[type=tel]');

        await input.setValue('+234 801 234 5678');
        expect(value.value).toBe('+2348012345678');
        expect(wrapper.get('[role=combobox]').text()).toContain('+234');
        await input.setValue('');
        expect(value.value).toBe('');
        expect(wrapper.get('[role=combobox]').text()).toContain('+234');
    });

    it('checks numbers properly', () => {
        expect(isPhoneValid('')).toBe(true);
        expect(isPhoneValid('+2348012345678')).toBe(true);
        expect(isPhoneValid('+2348012345678095')).toBe(false);
    });
});

describe('XColorPicker', () => {
    const inPanel = (selector: string) => document.querySelector<HTMLElement>(`[role=dialog] ${selector}`)!;
    const button = (text: string) => [...document.querySelectorAll<HTMLElement>('[role=dialog] button')].find((item) => item.textContent?.includes(text) || item.ariaLabel === text || item.getAttribute('aria-label') === text)!;

    /** The field itself is the button. */
    const openPicker = async (wrapper: ReturnType<typeof field>['wrapper']) => {
        await wrapper.get('[aria-label^=Brand]').trigger('click');
        await flushPromises();
    };

    it('can sit on the page, and changes the color at once', async () => {
        const { value, wrapper } = field<string>(XColorPicker, '', { label: 'Brand', inline: true, clearable: true });

        expect(document.querySelector('[role=dialog]')).toBeNull();
        expect(wrapper.get<HTMLInputElement>('[aria-label="Color value"]').element.value).toBe('');
        await wrapper.get('[aria-label="Teal"]').trigger('click');
        expect(value.value).toBe('#0f766e');
        expect(wrapper.text()).not.toContain('Cancel');
    });

    it('reads every way of writing a colour', () => {
        const read = (text: string, alpha = true) => {
            const color = readColor(text, alpha);

            return color && writeColor(color);
        };

        expect(['0F766E', '#0f766e', 'rgb(15, 118, 110)', 'rgb(15 118 110)'].map((text) => read(text))).toEqual(Array(4).fill('#0f766e'));
        expect(read('#fff')).toBe('#ffffff');
        expect(read('hsl(0 100% 50% / 50%)')).toBe('#ff000080');
        expect(read('#ff000080', false)).toBe('#ff0000');
        expect(['', 'teal', '#12', 'rgb(1, 2)'].map((text) => read(text))).toEqual(Array(4).fill(undefined));
    });

    it('takes typed text, and goes back when it is not a colour', async () => {
        const { value, wrapper } = field<string>(XColorPicker, '#0f766e', { label: 'Brand' });

        await openPicker(wrapper);
        const input = new DOMWrapper(inPanel('input') as HTMLInputElement);

        await input.setValue('#f0');
        expect(value.value).toBe('#0f766e');
        await input.trigger('blur');
        expect(input.element.value).toBe('#0f766e');
        await input.setValue('2563EB');
        expect(value.value).toBe('#2563eb');
        await input.trigger('blur');
        await input.setValue('');
        await input.trigger('blur');
        expect(value.value).toBe('');
        wrapper.unmount();
    });

    it('previews live, and Cancel puts the old colour back', async () => {
        const { value, wrapper } = field<string>(XColorPicker, '#0f766e', { label: 'Brand' });

        await openPicker(wrapper);
        button('Blue').click();
        expect(value.value).toBe('#2563eb');
        await flushPromises();
        button('Cancel').click();
        expect(value.value).toBe('#0f766e');
        wrapper.unmount();
    });

    it('keeps the hue while the colour is grey, and has no accessibility errors', async () => {
        const { value, wrapper } = field<string>(XColorPicker, '#808080', { label: 'Brand', alpha: true });

        await openPicker(wrapper);

        for (let press = 0; press < 12; press++) {
            inPanel('[aria-label=Hue]').dispatchEvent(new KeyboardEvent('keydown', { key: 'PageUp', bubbles: true }));
            await flushPromises();
        }

        expect(value.value).toBe('#808080');
        expect(inPanel('[aria-label=Hue]').getAttribute('aria-valuenow')).toBe('120');
        inPanel('[role=application]').dispatchEvent(new KeyboardEvent('keydown', { key: 'End', shiftKey: true, bubbles: true }));
        await flushPromises();
        expect(value.value).toBe('#008000');

        const { violations } = await axe.run(document.body, { rules: { 'color-contrast': { enabled: false }, region: { enabled: false } } });
        expect(violations.map(({ id, nodes }) => `${id}: ${nodes.map((node) => node.html).join(' ')}`)).toEqual([]);
        wrapper.unmount();
    });
});

describe('XMoneyInput', () => {
    it('stores minor units and tidies on blur', async () => {
        const { value, wrapper } = field<number | null>(XMoneyInput, null, { label: 'Price' });
        const input = wrapper.get('input');

        await input.setValue('1234.5');
        expect(value.value).toBe(123450);
        expect(input.element.value).toBe('1,234.5');
        await input.trigger('blur');
        expect(input.element.value).toBe('1,234.50');
        await input.setValue('');
        expect(value.value).toBeNull();
    });

    it('handles currencies without decimals, and awkward amounts', () => {
        expect(currencyDigits('XAF')).toBe(0);
        expect(toMinor('5,000', 0)).toBe(5000);
        expect(toMinor('1.10', 2)).toBe(110);
        expect(fromMinor(5, 2)).toBe('0.05');
        expect(fromMinor(0, 2)).toBe('0.00');
        expect(formatTyped('00.5x', 2)).toBe('0.5');
    });
});

describe('XMaskInput', () => {
    const write = (mask: string, typed: string) => applyMask(typed, parseMask(mask)).text;

    it.each([
        ['99/99/9999', '12', '12'],
        ['99/99/9999', '123', '12/3'],
        ['99/99/9999', '12/', '12/'],
        ['99/99/9999', '12-03-2026x9', '12/03/2026'],
        ['(999)', '123', '(123)'],
        ['AAA-999aa', 'abc1 23De', 'ABC-123De'],
        ['\\A-99', '12', 'A-12'],
        ['+234 999 999 9999', '8012345678', '+234 801 234 5678'],
        ['+234 999 999 9999', '+2348012345678', '+234 801 234 5678'],
    ])('writes %s from %s', (mask, typed, text) => {
        expect(write(mask, typed)).toBe(text);
    });

    it('knows when the required part is in', () => {
        const mask = parseMask('99999?-9999');

        expect(applyMask('1234', mask).complete).toBe(false);
        expect(applyMask('12345', mask)).toMatchObject({ complete: true, text: '12345' });
        expect(applyMask('123456', mask)).toMatchObject({ complete: true, text: '12345-6' });
    });

    it('keeps only what was typed with unmask, even when it starts like the fixed part', async () => {
        const onComplete = vi.fn();
        const { value, wrapper } = field<string>(XMaskInput, '2345', { label: 'Number', mask: '+234 9999 99', unmask: true, onComplete });
        const input = wrapper.get('input');

        expect(input.element.value).toBe('+234 2345');
        await input.setValue('+234 234567');
        expect(value.value).toBe('234567');
        expect(input.element.value).toBe('+234 2345 67');
        expect(onComplete).toHaveBeenCalledExactlyOnceWith('234567');
    });

    it('steps back over a fixed character at the end, so it can be deleted', async () => {
        const { value, wrapper } = field<string>(XMaskInput, '(123)', { label: 'Code', mask: '(999)' });
        const { element } = wrapper.get('input');
        const backspace = async () => {
            const caret = element.selectionStart!;
            element.value = element.value.slice(0, caret - 1) + element.value.slice(caret);
            element.setSelectionRange(caret - 1, caret - 1);
            element.dispatchEvent(new InputEvent('input', { inputType: 'deleteContentBackward' }));
            await flushPromises();
        };

        element.setSelectionRange(5, 5);
        await backspace();
        expect([value.value, element.selectionStart]).toEqual(['(123)', 4]);
        await backspace();
        expect(value.value).toBe('(12');
    });

    it('drops a lone fixed part, and a half-filled value only when asked', async () => {
        for (const [clearIncomplete, left] of [[false, '12/3'], [true, '']] as const) {
            const { value, wrapper } = field<string>(XMaskInput, '', { label: 'Date', mask: '99/99', clearIncomplete });
            await wrapper.get('input').setValue('123');
            await wrapper.get('input').trigger('blur');
            expect(value.value).toBe(left);
        }

        const { value, wrapper } = field<string>(XMaskInput, '', { label: 'Phone', mask: '+234 999' });
        await wrapper.get('input').setValue('+234');
        expect(value.value).toBe('');
        await wrapper.get('input').trigger('blur');
        expect(wrapper.get('input').element.value).toBe('');
    });
});

describe('XSlider', () => {
    it('gives a number for a number and an array for an array', async () => {
        const onCommit = vi.fn();
        const one = field<number>(XSlider, 20, { label: 'Volume', step: 5, name: 'volume', onCommit });
        await flushPromises();
        await one.wrapper.get('[role=slider]').trigger('focus');
        await one.wrapper.get('[role=slider]').trigger('keydown', { key: 'ArrowRight' });
        expect(one.value.value).toBe(25);
        expect(onCommit).toHaveBeenCalledWith(25);
        expect(one.wrapper.get<HTMLInputElement>('input[name=volume]').element.value).toBe('25');

        const two = field<number[]>(XSlider, [20, 30], { label: 'Price', minGap: 10 });
        await flushPromises();
        const [first, second] = two.wrapper.findAll('[role=slider]');
        await first!.trigger('focus');
        await first!.trigger('keydown', { key: 'ArrowRight' });
        expect(two.value.value).toEqual([20, 30]);
        await second!.trigger('focus');
        await second!.trigger('keydown', { key: 'End' });
        expect(two.value.value).toEqual([20, 100]);
    });

    it('writes and reads the value the same way', () => {
        const { wrapper } = field<number>(XSlider, 0.15, { label: 'Discount', max: 1, step: 0.05, format: { style: 'percent' } });

        expect(wrapper.text()).toContain('15%');
        expect(wrapper.get('[role=slider]').attributes('aria-valuetext')).toBe('15%');
    });
});

describe('XNumberField', () => {
    it('steps, and gives null when emptied', async () => {
        const { value, wrapper } = field<number | null>(XNumberField, 2, { label: 'Quantity' });

        await wrapper.get('input').trigger('keydown', { key: 'ArrowUp' });
        expect(value.value).toBe(3);
        await wrapper.get('input').setValue('');
        await wrapper.get('input').trigger('blur');
        expect(value.value).toBeNull();
    });
});

describe('XOtpInput', () => {
    it('fills from a paste and reports completion', async () => {
        const onComplete = vi.fn();
        const { value, wrapper } = field<string>(XOtpInput, '', { label: 'Code', length: 4, onComplete });

        await flushPromises();
        wrapper.get('input').element.dispatchEvent(Object.assign(new Event('paste', { bubbles: true }), { clipboardData: { getData: () => '0123' } }));
        await flushPromises();

        expect(value.value).toBe('0123');
        expect(onComplete).toHaveBeenCalledWith('0123');
    });
});

describe('XDatePicker', () => {
    const open = async (props: Record<string, unknown>, initial: unknown = null) => {
        const result = field<unknown>(XDatePicker, initial, { label: 'Due', ...props });

        await result.wrapper.get('button').trigger('click');
        await flushPromises();

        return result;
    };
    const day = async (iso: string) => {
        document.querySelector<HTMLElement>(`[data-value="${iso}"]:not([data-outside-view])`)!.click();
        await flushPromises();
    };

    it('picks a day within the limits', async () => {
        const { value, wrapper } = await open({ min: '2026-12-05' }, '2026-12-06');

        expect(await violations()).toEqual([]);
        await day('2026-12-04');
        expect(value.value).toBe('2026-12-06');
        await day('2026-12-09');
        expect(value.value).toBe('2026-12-09');
        expect(wrapper.get('button').text()).toBe('9 Dec, 2026');
        expect(wrapper.get('button').attributes('aria-expanded')).toBe('false');
        wrapper.unmount();
    });

    it('gives a range only when both ends are chosen, in order', async () => {
        const start = { start: '2026-12-01', end: '2026-12-02' };
        const { value, wrapper } = await open({ mode: 'range' }, start);

        await day('2026-12-20');
        expect(value.value).toEqual(start);
        await day('2026-12-10');
        expect(value.value).toEqual({ start: '2026-12-10', end: '2026-12-20' });
        wrapper.unmount();
    });

    it('keeps the time when the day changes, and edits it in 12-hour form', async () => {
        const { value, wrapper } = await open({ mode: 'datetime', hourCycle: '12' }, '2026-12-06T21:30');

        await day('2026-12-07');
        expect(value.value).toBe('2026-12-07T21:30');

        const period = document.querySelector<HTMLSelectElement>('[aria-label="AM or PM"]')!;
        period.value = 'AM';
        period.dispatchEvent(new Event('change'));
        await flushPromises();
        expect(value.value).toBe('2026-12-07T09:30');
        wrapper.unmount();
    });

    it('formats every mode, and ignores bad values', () => {
        expect(formatValue('2026-12-06T00:05', 'datetime', '12')).toBe('6 Dec, 2026 · 12:05 AM');
        expect(formatValue('13:05', 'time', '24')).toBe('13:05');
        expect(formatValue({ start: '2026-12-06', end: '2026-12-06' }, 'range', '24')).toBe('6 Dec, 2026');
        expect(formatValue({ start: '2026-12-06', end: '2026-12-12' }, 'range', '24')).toBe('6 Dec – 12 Dec, 2026');
        expect(formatValue({ start: '2026-12-30', end: '2027-01-02' }, 'range', '24')).toBe('30 Dec, 2026 – 2 Jan, 2027');
        expect(formatValue('nonsense', 'date', '24')).toBe('');
    });
});

describe('XFilePicker', () => {
    it('draws a large drop zone, and rows for files already read with their own line, a status and Remove', async () => {
        const onRemoveExisting = vi.fn();
        const file = { id: 7, name: 'projects.csv', meta: '9 KB · 48 rows · 7 columns', status: 'Read', removable: true };
        const { wrapper } = field<File[]>(XFilePicker, [], {
            label: 'CSV file', variant: 'large', title: 'Drop your CSV file here', description: 'Up to 5 MB.', existing: [file], onRemoveExisting,
        });

        expect(wrapper.get('label.x-file-picker').text()).toContain('or choose a file from your computer');
        expect(wrapper.get('label.x-file-picker span.font-medium.text-primary-ink').text()).toBe('choose a file');
        const row = wrapper.get('li');
        expect(row.text()).toContain('9 KB · 48 rows · 7 columns');
        expect(row.text()).toContain('Read');
        expect(row.text()).not.toContain('Saved');
        await wrapper.get('[aria-label="Remove projects.csv"]').trigger('click');
        expect(onRemoveExisting).toHaveBeenCalledWith(file);
    });

    it('takes its own text for the button', () => {
        const { wrapper } = field<File[]>(XFilePicker, [], { label: 'Files', browseText: 'Pick files' });

        expect(wrapper.get('label.x-file-picker').text()).toContain('Pick files');
        expect(wrapper.find('li [aria-label^="Remove"]').exists()).toBe(false);
    });

    it('refuses dropped files of the wrong type or size', async () => {
        const onReject = vi.fn();
        const { value, wrapper } = field<File[]>(XFilePicker, [], { label: 'Files', accept: '.pdf', maxSize: 1, onReject });
        const good = new File(['a'], 'good.PDF');
        const large = new File([new Uint8Array(1024 * 1024 + 1)], 'large.pdf');

        await wrapper.get('label.x-file-picker').trigger('drop', { dataTransfer: { files: [good, large, new File(['a'], 'bad.exe')] } });

        expect(value.value.map((file) => file.name)).toEqual(['good.PDF']);
        expect(wrapper.text()).toContain('large.pdf is larger than 1 MB.');
        expect(wrapper.text()).toContain('bad.exe is not an accepted file type.');
        expect(onReject).toHaveBeenCalledOnce();
        await wrapper.get('[aria-label="Remove good.PDF"]').trigger('click');
        expect(value.value).toEqual([]);
    });

    it('shows how each upload is going', async () => {
        const files = ['a', 'b', 'c', 'd', 'e'].map((name) => new File(['x'], `${name}.pdf`));
        const keys = files.map(filePickerKey) as [string, string, string, string, string];
        const [onRetry, onRemove] = [vi.fn(), vi.fn()];
        const { value, wrapper } = field<File[]>(XFilePicker, files, {
            label: 'Files', progress: { [keys[0]]: 42.4, [keys[1]]: 'processing', [keys[2]]: 100, [keys[3]]: 60 }, failed: { [keys[3]]: 'Too slow' }, onRetry, onRemove,
        });

        expect(wrapper.findAll('li').map((row) => row.text().replace(/^.*\.pdf/, ''))).toEqual(['Uploading · 42%', 'Processing', 'Uploaded · 1 B', 'Too slow', 'PDF · 1 B']);
        expect(wrapper.get('[role="status"]').text()).toBe('Uploaded: c.pdf. Failed: d.pdf.');
        await wrapper.get('[aria-label="Try d.pdf again"]').trigger('click');
        expect(onRetry).toHaveBeenCalledWith(files[3]);
        await wrapper.get('[aria-label="Cancel a.pdf"]').trigger('click');
        expect(onRemove).toHaveBeenCalledWith(files[0]);
        expect(value.value).toHaveLength(4);
    });

    it('takes one number for files sent together', () => {
        const rows = (progress: number | null) => field<File[]>(XFilePicker, [new File(['x'], 'a.pdf'), new File(['x'], 'b.pdf')], { label: 'Files', progress }).wrapper;

        expect(rows(30).text().match(/Uploading · 30%/g)).toHaveLength(2);
        expect(rows(100).text()).toContain('Processing');
        expect(rows(30).find('li button').exists()).toBe(false);
        expect(rows(null).text()).not.toContain('Uploading');
    });

    it('understands wildcards', () => {
        expect(matchesAccept(new File([], 'a.png', { type: 'image/png' }), '.pdf, image/*')).toBe(true);
        expect(matchesAccept(new File([], 'a.mp4', { type: 'video/mp4' }), '.pdf, image/*')).toBe(false);
    });
});

describe('XDialog', () => {
    it('closes on Escape unless persistent', async () => {
        const isOpen = ref(true);
        const persistent = ref(true);
        const wrapper = mount(
            defineComponent(() => () => h(XDialog, { title: 'Invite', open: isOpen.value, persistent: persistent.value, 'onUpdate:open': (next: boolean) => (isOpen.value = next) })),
            { attachTo: document.body },
        );
        const escape = async () => {
            document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
            await flushPromises();
        };

        await flushPromises();
        expect(await violations()).toEqual([]);
        await escape();
        expect(isOpen.value).toBe(true);
        persistent.value = false;
        await flushPromises();
        await escape();
        expect(isOpen.value).toBe(false);
        wrapper.unmount();
    });

    it('keeps the title small in the compose look, with the context before it and the buttons in a bar', async () => {
        const wrapper = mount(XDialog, {
            props: { open: true, title: 'New project', description: 'Name the project, then create it.', variant: 'compose' },
            slots: { context: () => h('span', 'Halcyon Studio'), default: () => h(XInput, { plain: true, 'aria-label': 'Project name' }), footer: () => h('button', 'Create project') },
            attachTo: document.body,
        });

        await flushPromises();
        const dialog = document.querySelector('[role=dialog]')!;

        expect(await violations()).toEqual([]);
        expect(dialog.querySelector('h2')?.className).toContain('text-sm');
        expect(dialog.textContent).toMatch(/^Halcyon StudioNew project/);
        expect(dialog.querySelector('p')?.className).toContain('sr-only');
        expect(dialog.querySelector('button')?.parentElement?.className).toContain('border-t');
        expect(dialog.querySelector('input')?.className).not.toContain('border');
        wrapper.unmount();
    });
});

describe('XAvatar', () => {
    it.each([['Ada Lovelace', 'AL'], ['Ada', 'AD'], ['  ', '?'], ['Ada King Lovelace', 'AL']])('shows initials for "%s"', (name, initials) => {
        expect(mount(XAvatar, { props: { name } }).text()).toBe(initials);
    });

    it('is round by default, and square for things that are not people', () => {
        expect(mount(XAvatar, { props: { name: 'Ada Lovelace' } }).classes()).toContain('rounded-full');

        const square = mount(XAvatar, { props: { name: 'Brand refresh', shape: 'square', size: 'sm' } });

        expect(square.classes()).toContain('rounded-md');
        expect(square.classes()).not.toContain('rounded-full');
    });

    it('takes a colour for its initials, which wins over colorful', () => {
        const style = (mount(XAvatar, { props: { name: 'Brand refresh', color: '#1F6FCF', colorful: true } }).element as HTMLElement).style;

        // Mixed towards the text colour, so the initials read well on their own tint in light and dark.
        expect(style.color).toBe('color-mix(in oklab, #1F6FCF 70%, var(--color-foreground))');
    });
});

describe('XTextarea', () => {
    it('writes Markdown from the toolbar, around the selection, and counts the characters', async () => {
        const { value, wrapper } = field(XTextarea, 'Ship the new logo', { label: 'Description', toolbar: true, counter: true, maxlength: 2000 });
        const box = wrapper.get('textarea').element as HTMLTextAreaElement;

        expect(await violations()).toEqual([]);
        expect(wrapper.text()).toContain('17 / 2,000');

        box.setSelectionRange(9, 17);
        await wrapper.get('button[aria-label=Bold]').trigger('click');

        expect(value.value).toBe('Ship the **new logo**');
        expect([box.selectionStart, box.selectionEnd]).toEqual([11, 19]);
        expect(wrapper.text()).toContain('21 / 2,000');
    });

    it('can be plain, with no border, and grow with its text', () => {
        const { wrapper } = field(XTextarea, '', { 'aria-label': 'Description', plain: true, rows: 2 });
        const classes = wrapper.get('textarea').classes();

        expect(classes).toContain('field-sizing-content');
        expect(classes).not.toContain('border');
        wrapper.unmount();
    });

    it('takes marks off again, and lists whole lines', () => {
        expect(formatMarkdown('a **b** c', 4, 5, 'bold')).toEqual({ text: 'a b c', start: 2, end: 3 });
        expect(formatMarkdown('One\nTwo', 1, 6, 'bulletList').text).toBe('- One\n- Two');
        expect(formatMarkdown('- One\n- Two', 0, 11, 'bulletList').text).toBe('One\nTwo');
        expect(formatMarkdown('One\nTwo', 0, 7, 'numberList').text).toBe('1. One\n2. Two');
        expect(formatMarkdown('See docs', 4, 8, 'link')).toEqual({ text: 'See [docs](https://)', start: 11, end: 19 });
    });
});

describe('XPassword', () => {
    const rules = { min: 12, mixedCase: true, numbers: true, symbols: true };

    it('ticks off the rules that are met', () => {
        expect(passwordRequirements('Harbour7', rules).map(({ key, met }) => [key, met])).toEqual([
            ['min', false],
            ['mixedCase', true],
            ['numbers', true],
            ['symbols', false],
        ]);
    });

    it('only lists the maximum once it is passed', () => {
        expect(passwordRequirements('abc', { max: 4 })).toEqual([]);
        expect(passwordRequirements('abcdef', { max: 4 })).toEqual([{ key: 'max', label: 'No more than 4 characters', met: false }]);
    });

    it('rates common and long passwords', () => {
        expect(passwordStrength('password123')).toBeLessThanOrEqual(1);
        expect(passwordStrength('aaaaaaaaaaaaaaaa')).toBe(1);
        expect(passwordStrength('Quiet-Harbour-47-Lantern')).toBe(4);
        // An unmet rule holds it back, however long it is.
        expect(passwordStrength('quiet-harbour-47-lantern', { mixedCase: true })).toBeLessThanOrEqual(2);
    });

    it('generates passwords that meet the rules', () => {
        for (let round = 0; round < 50; round++) {
            const password = generatePassword(rules);

            expect(password).toHaveLength(16);
            expect(password).toMatch(/[a-z]/);
            expect(password).toMatch(/[A-Z]/);
            expect(password).toMatch(/[0-9]/);
            expect(password).not.toMatch(/[0O1lI]/);
            expect(passwordRequirements(password, rules).every((requirement) => requirement.met)).toBe(true);
            expect(passwordStrength(password, rules)).toBe(4);
        }

        expect(generatePassword({ min: 24 })).toHaveLength(24);
        expect(generatePassword({ max: 12 })).toHaveLength(12);
    });

    it('writes the rules for password managers', () => {
        expect(passwordRulesAttribute(rules)).toBe('minlength: 12; required: lower; required: upper; required: digit; required: special;');
    });

    it('warns about Caps Lock while focused', async () => {
        const { wrapper } = field(XPassword, '');
        const input = wrapper.find('input');

        await input.trigger('focus');
        const event = new KeyboardEvent('keydown', { key: 'A' });

        Object.defineProperty(event, 'getModifierState', { value: (key: string) => key === 'CapsLock' });
        input.element.dispatchEvent(event);
        await flushPromises();
        expect(wrapper.text()).toContain('Caps Lock');

        await input.trigger('blur');
        expect(wrapper.text()).not.toContain('Caps Lock');
    });

    it('says when the repeat does not match, once it is as long', async () => {
        const { value, wrapper } = field(XPassword, 'Harb', { label: 'Repeat password', match: 'Harbour7!' });

        await wrapper.find('input').trigger('focus');
        expect(wrapper.text()).not.toContain('does not match');
        value.value = 'Harbour7?';
        await flushPromises();
        expect(wrapper.text()).toContain('This does not match your new password.');
        value.value = 'Harbour7!';
        await flushPromises();
        expect(wrapper.text()).toContain('Both passwords match.');
        value.value = 'Harb';
        await wrapper.find('input').trigger('blur');
        expect(wrapper.text()).toContain('This does not match your new password.');
    });

    it('switches autocomplete between signing in and a new password', () => {
        expect(mount(XPassword).find('input').attributes('autocomplete')).toBe('current-password');
        expect(mount(XPassword, { props: { strength: true } }).find('input').attributes('autocomplete')).toBe('new-password');
    });
});

describe('XAutocomplete', () => {
    it('marks every typed word, ignoring accents', () => {
        expect(highlightParts('São Paulo', 'sao pa')).toEqual([
            { text: 'São', match: true },
            { text: ' ', match: false },
            { text: 'Pa', match: true },
            { text: 'ulo', match: false },
        ]);
    });

    it('finishes the word, keeping what was typed', () => {
        const emails = [{ value: 'a', label: 'ada@gmail.com' }];

        expect(completionFor('ADA@g', emails)).toBe('mail.com');
        expect(completionFor('ada@gmail.com', emails)).toBe('');
        expect(completionFor('', emails)).toBe('');
    });

    it('keeps free text and suggests as you type', async () => {
        const { value, wrapper } = field(XAutocomplete, '', { label: 'City', options: ['Lagos', 'Lahore', 'Accra'] });

        await wrapper.find('input').setValue('la');
        await flushPromises();
        expect(listOptions().map((option) => option.textContent!.trim())).toEqual(['Lagos', 'Lahore']);
        expect(value.value).toBe('la');

        await choose('Lahore');
        expect(value.value).toBe('Lahore');
    });

    it('adds chips with a comma and removes them with Backspace', async () => {
        const { value, wrapper } = field(XAutocomplete, ['ada@example.com'], { label: 'Invite', multiple: true, options: [] });
        const input = wrapper.find('input');

        await input.setValue('sara@example.com');
        await input.trigger('keydown', { key: ',' });
        expect(value.value).toEqual(['ada@example.com', 'sara@example.com']);

        await input.setValue('');
        await input.trigger('keydown', { key: 'Backspace' });
        expect(value.value).toEqual(['ada@example.com']);
    });

    it('marks chips that fail the check, and the field until they are gone', async () => {
        const isEmail = (value: string) => value.includes('@') && value.includes('.');
        const { value, wrapper } = field(XAutocomplete, ['segun@halcyon.studio', 'halima@'], { label: 'Invite', multiple: true, options: [], check: isEmail });
        const chips = () => wrapper.findAll('.rounded-pill.border');

        expect(chips().map((chip) => chip.classes().includes('text-destructive-ink'))).toEqual([false, true]);
        expect(chips()[1]!.text()).toContain('not valid');
        expect(wrapper.find('input').attributes('aria-invalid')).toBe('true');

        await wrapper.get('[aria-label="Remove halima@"]').trigger('click');
        expect(value.value).toEqual(['segun@halcyon.studio']);
        expect(wrapper.find('input').attributes('aria-invalid')).toBeUndefined();
    });

    it('accepts the inline ending with Tab', async () => {
        const { value, wrapper } = field(XAutocomplete, 'ada@g', { label: 'Email', inline: true, options: ['ada@gmail.com'] });

        await wrapper.find('input').trigger('keydown', { key: 'Tab' });
        expect(value.value).toBe('ada@gmail.com');
    });
});
