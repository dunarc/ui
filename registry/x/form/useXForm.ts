import { reactive } from 'vue';
import { addValidation, type XFormChecks, type XFormFields, type XFormSchema } from './validation';

type Errors = Record<string, string | string[]>;
type Output<Schema extends XFormSchema> = NonNullable<Schema['~standard']['types']>['output'];

export type XForm<Fields extends object, Values = Fields> = Fields &
    XFormChecks & {
        errors: Record<string, string>;
        readonly hasErrors: boolean;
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

/** A form with a schema, which has to pass before your submit function runs. */
export function useXForm<Schema extends XFormSchema, Fields extends object>(schema: Schema, fields: Fields & XFormFields<Schema>): XForm<Fields, Output<Schema>> {
    let initial: Fields = copy(fields);

    const form = reactive({
        ...copy(initial),
        errors: {} as Record<string, string>,
        processing: false,
        get hasErrors(): boolean {
            return Object.keys(this.errors).length > 0;
        },
        data: () => Object.fromEntries(Object.keys(initial).map((key) => [key, form[key as keyof Fields]])) as Fields,
        defaults(changes: Partial<Fields> = form.data()) {
            initial = { ...initial, ...copy(changes) };

            return form;
        },
        reset(...names: (keyof Fields)[]) {
            const values = copy(initial);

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
                } finally {
                    form.processing = false;
                }
            });
        },
    });
}
