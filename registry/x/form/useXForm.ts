import { reactive, shallowRef } from 'vue';
import { addValidation, type XFormChecks, type XFormFields, type XFormSchema } from './validation';

type Errors = Record<string, string | string[]>;
type Output<Schema extends XFormSchema> = NonNullable<Schema['~standard']['types']>['output'];

export type XForm<Fields extends object, Values = Fields> = Fields &
    XFormChecks & {
        errors: Record<string, string>;
        readonly hasErrors: boolean;
        /** True when a field differs from where the form started, or from the last save. */
        readonly isDirty: boolean;
        processing: boolean;
        data: () => Fields;
        /** Changes what reset goes back to. */
        defaults: (fields?: Partial<Fields>) => XForm<Fields, Values>;
        reset: (...fields: (keyof Fields)[]) => XForm<Fields, Values>;
        /** Shows errors from your server. */
        setError: (errors: Errors) => XForm<Fields, Values>;
        clearErrors: (...fields: string[]) => XForm<Fields, Values>;
        /** Runs your function with the checked values once the schema passes. `processing` is true until it finishes. */
        submit: (action: (values: Values) => unknown) => Promise<void>;
    };

function copy<T>(value: T): T {
    if (Array.isArray(value)) {
        return value.map(copy) as T;
    }

    return Object.prototype.toString.call(value) === '[object Object]'
        ? (Object.fromEntries(Object.entries(value as object).map(([key, item]) => [key, copy(item)])) as T)
        : value;
}

function same(a: unknown, b: unknown): boolean {
    if (a instanceof Date && b instanceof Date) {
        return a.getTime() === b.getTime();
    }

    if (Array.isArray(a) && Array.isArray(b)) {
        return a.length === b.length && a.every((item, index) => same(item, b[index]));
    }

    const plain = (value: unknown): value is Record<string, unknown> => Object.prototype.toString.call(value) === '[object Object]';

    if (plain(a) && plain(b)) {
        const keys = Object.keys(a);

        return keys.length === Object.keys(b).length && keys.every((key) => same(a[key], b[key]));
    }

    return Object.is(a, b);
}

/** A form with a schema, which has to pass before your submit function runs. */
export function useXForm<Schema extends XFormSchema, Fields extends object>(schema: Schema, fields: Fields & XFormFields<Schema>): XForm<Fields, Output<Schema>> {
    // A ref, so isDirty updates when defaults change after a save.
    const initial = shallowRef<Fields>(copy(fields));

    const form = reactive({
        ...copy(initial.value),
        errors: {} as Record<string, string>,
        processing: false,
        get hasErrors(): boolean {
            return Object.keys(this.errors).length > 0;
        },
        get isDirty(): boolean {
            return !same(form.data(), initial.value);
        },
        data: () => Object.fromEntries(Object.keys(initial.value).map((key) => [key, form[key as keyof Fields]])) as Fields,
        defaults(changes: Partial<Fields> = form.data()) {
            initial.value = { ...initial.value, ...copy(changes) };

            return form;
        },
        reset(...names: (keyof Fields)[]) {
            const values = copy(initial.value);

            Object.assign(form, names.length > 0 ? Object.fromEntries(names.map((name) => [name, values[name]])) : values);

            return form;
        },
        setError(errors: Errors) {
            // Laravel's JSON answers hold a list of messages per field.
            Object.entries(errors).forEach(([name, message]) => (form.errors[name] = Array.isArray(message) ? (message[0] ?? '') : message));

            return form;
        },
        clearErrors(...names: string[]) {
            form.errors = Object.fromEntries(Object.entries(form.errors).filter(([name]) => names.length > 0 && !names.includes(name)));

            return form;
        },
    }) as unknown as XForm<Fields, Output<Schema>>;

    const { check, send } = addValidation<Output<Schema>>(form as Parameters<typeof addValidation>[0], schema);

    return Object.assign(form, {
        check,
        submit: async (action: (values: Output<Schema>) => unknown) => {
            if (form.processing) {
                return;
            }

            await send(async (values) => {
                form.clearErrors();
                form.processing = true;

                try {
                    await action(values);

                    // As with Inertia, what was sent becomes the starting point, unless the server refused it.
                    if (!form.hasErrors) {
                        form.defaults();
                    }
                } finally {
                    form.processing = false;
                }
            });
        },
    });
}
