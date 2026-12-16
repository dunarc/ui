// @vitest-environment jsdom
import { router } from '@inertiajs/vue3';
import { flushPromises, mount, type VueWrapper } from '@vue/test-utils';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { defineComponent, h, type Component } from 'vue';
import { z } from 'zod';
import { XAvatarField } from './avatar-field';
import { XCheckbox } from './checkbox';
import { XCountrySelect } from './country-select';
import { XDatePicker } from './date-picker';
import { XFilePicker } from './file-picker';
import { useXForm } from './form';
import { useXForm as useInertiaForm } from './form/useXForm.inertia';
import { XInput } from './input';
import { XMediaPicker } from './media-picker';
import { XMoneyInput } from './money-input';
import { XNumberField } from './number-field';
import { XOtpInput } from './otp-input';
import { XPhoneInput } from './phone-input';
import { XRadioCards } from './radio-cards';
import { XRadioGroup } from './radio-group';
import { XSelect } from './select';
import { XSelectButton } from './select-button';
import { XSwitch } from './switch';
import { XTextarea } from './textarea';
import { XUserSelect } from './user-select';

const schema = z
    .object({ name: z.string().trim().min(1, 'Enter a name.'), email: z.email('Enter a valid email.'), tags: z.array(z.object({ label: z.string().min(1, 'Name this tag.') })) })
    .refine((data) => data.name !== data.email, 'Name and email must differ.');
const empty = { name: '', email: '', tags: [] as { label: string }[] };
const good = { name: ' Ada ', email: 'ada@example.com' };

let wrapper: VueWrapper | undefined;

/** Runs the form inside a component that shows two fields. */
function use<T extends { name: string; email: string; errors: object }>(create: () => T, submit: (form: T) => void = () => {}): T {
    let form!: T;

    wrapper = mount(
        defineComponent(() => {
            form = create();

            const field = (name: 'name' | 'email') => h(XInput, { id: name, modelValue: form[name], error: (form.errors as Record<string, string>)[name], 'onUpdate:modelValue': (value) => Object.assign(form, { [name]: value }) });

            return () => [h(XInput, { id: 'other', error: 'Another form' }), h('form', { onSubmit: (event: Event) => (event.preventDefault(), submit(form)) }, [field('name'), field('email')])];
        }),
        { attachTo: document.body },
    );

    return form;
}

beforeAll(() => {
    globalThis.ResizeObserver = class {
        observe() {}
        unobserve() {}
        disconnect() {}
    };
});

afterEach(() => {
    wrapper?.unmount();
    document.body.replaceChildren();
    vi.restoreAllMocks();
});

describe('useXForm', () => {
    it('stays quiet until submit, then focuses the first mistake of that form', async () => {
        const action = vi.fn();
        const form = use(() => useXForm(schema, empty), (form) => void form.submit(action));

        form.email = 'a';
        await flushPromises();
        expect(form.errors).toEqual({});

        await wrapper!.find('form').trigger('submit');
        await flushPromises();
        expect(form.errors).toEqual({ name: 'Enter a name.', email: 'Enter a valid email.' });
        expect(document.activeElement!.id).toBe('name');
        expect(action).not.toHaveBeenCalled();

        form.name = 'Ada';
        await flushPromises();
        expect(form.errors).toEqual({ email: 'Enter a valid email.' });
    });

    it('gives checked values to submit once, and shows what the server refuses', async () => {
        let finish!: () => void;
        const action = vi.fn(() => new Promise<void>((resolve) => (finish = resolve)));
        const form = use(() => useXForm(schema, empty));

        Object.assign(form, good);
        void form.submit(action);
        void form.submit(action);
        await flushPromises();
        void form.submit(action);
        await flushPromises();
        expect(action.mock.calls).toEqual([[{ name: 'Ada', email: 'ada@example.com', tags: [] }]]);
        expect(form.processing).toBe(true);

        form.setError({ email: ['Already taken.', 'Second message'] });
        finish();
        await flushPromises();
        expect(form.processing).toBe(false);
        expect(form.errors).toEqual({ email: 'Already taken.' });

        form.name = 'Grace';
        await flushPromises();
        expect(form.hasErrors).toBe(true);

        form.email = 'grace@example.com';
        await flushPromises();
        expect(form.hasErrors).toBe(false);
    });

    it('stops loading when sending fails', async () => {
        const form = use(() => useXForm(schema, { ...empty, ...good }));

        await expect(form.submit(() => Promise.reject(new Error('Offline')))).rejects.toThrow('Offline');
        expect(form.processing).toBe(false);
    });

    it('checks only the fields of a step', async () => {
        const form = use(() => useXForm(schema, { ...empty, name: 'Ada', tags: [{ label: '' }] }), (form) => void form.check('tags'));
        const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});

        expect(await form.check('name')).toBe(true);
        expect(form.errors).toEqual({});
        await wrapper!.find('form').trigger('submit');
        await flushPromises();
        expect(form.errors).toEqual({ 'tags.0.label': 'Name this tag.' });
        expect(warn).toHaveBeenCalled();

        form.tags[0]!.label = 'New';
        await flushPromises();
        expect(form.errors).toEqual({});
    });

    it('puts rules about the whole form under "form"', async () => {
        const form = use(() => useXForm(schema, { ...empty, name: 'a@b.co', email: 'a@b.co' }));
        vi.spyOn(console, 'warn').mockImplementation(() => {});

        expect(await form.check()).toBe(false);
        expect(form.errors).toEqual({ form: 'Name and email must differ.' });
    });

    it('goes back to its first values, without old messages', async () => {
        const form = use(() => useXForm(schema, { ...empty, tags: [{ label: 'Old' }] }));

        await form.check();
        form.tags[0]!.label = 'Changed';
        form.reset().clearErrors();
        await flushPromises();
        expect(form.data()).toEqual({ ...empty, tags: [{ label: 'Old' }] });
        expect(form.errors).toEqual({});

        form.defaults({ name: 'Ada' }).reset('name');
        expect(form.name).toBe('Ada');
    });

    it('knows when it has changes, and starts again from a save the server took', async () => {
        const form = use(() => useXForm(schema, { ...empty, tags: [{ label: 'Old' }] }));

        expect(form.isDirty).toBe(false);
        form.tags[0]!.label = 'New';
        expect(form.isDirty).toBe(true);
        form.tags[0]!.label = 'Old';
        expect(form.isDirty).toBe(false);

        Object.assign(form, good);
        await form.submit(() => form.setError({ email: 'Already taken.' }));
        expect(form.isDirty).toBe(true);

        await form.submit(() => {});
        expect(form.isDirty).toBe(false);
        expect(form.reset().name).toBe(' Ada ');
    });
});

describe('useXForm with Inertia', () => {
    it('sends only when the schema passes, and keeps the server message after a reset', async () => {
        const post = vi.spyOn(router, 'post').mockImplementation(() => {});
        const form = use(() => useInertiaForm(schema, empty), (form) => form.post('/customers', { onFinish: () => form.reset('name') }));

        await wrapper!.find('form').trigger('submit');
        await flushPromises();
        expect(post).not.toHaveBeenCalled();
        expect(form.errors.name).toBe('Enter a name.');
        expect(document.activeElement!.id).toBe('name');

        Object.assign(form, good);
        await flushPromises();
        expect(form.hasErrors).toBe(false);

        await wrapper!.find('form').trigger('submit');
        await flushPromises();
        expect(post).toHaveBeenCalledOnce();

        const [url, data, visit] = post.mock.calls[0]! as unknown as [string, object, Record<string, (value?: unknown) => void>];
        expect([url, data]).toEqual(['/customers', { ...empty, ...good }]);

        visit.onStart!();
        visit.onError!({ name: 'Wrong name.' });
        await flushPromises();
        visit.onFinish!();
        await flushPromises();
        expect(form.name).toBe('');
        expect(form.errors.name).toBe('Wrong name.');
        expect(document.activeElement!.id).toBe('name');

        form.name = 'Grace';
        await flushPromises();
        expect(form.errors.name).toBeUndefined();
    });
});

describe('fields with an error', () => {
    const options = [{ value: 'a', label: 'A' }];
    const fields: Record<string, [Component, object?]> = {
        XAvatarField: [XAvatarField, { name: 'Ada' }], XCheckbox: [XCheckbox], XCountrySelect: [XCountrySelect], XDatePicker: [XDatePicker], XFilePicker: [XFilePicker], XInput: [XInput],
        XMediaPicker: [XMediaPicker], XMoneyInput: [XMoneyInput], XNumberField: [XNumberField], XOtpInput: [XOtpInput], XPhoneInput: [XPhoneInput], XRadioCards: [XRadioCards, { options }],
        XRadioGroup: [XRadioGroup, { options }], XSelect: [XSelect, { options }], XSelectButton: [XSelectButton, { options }], XSwitch: [XSwitch], XTextarea: [XTextarea],
        XUserSelect: [XUserSelect, { options }],
    };

    it.each(Object.keys(fields))('%s can be found and focused', async (name) => {
        const [component, props] = fields[name]!;
        let form!: { check: () => Promise<boolean>; errors: Record<string, string> };

        wrapper = mount(
            defineComponent(() => {
                form = useXForm(z.object({ field: z.string('Required.') }), { field: null });

                return () => h(component, { label: 'Field', ...props, error: form.errors.field });
            }),
            { attachTo: document.body },
        );

        await form.check();
        expect(document.activeElement).not.toBe(document.body);
    });
});
