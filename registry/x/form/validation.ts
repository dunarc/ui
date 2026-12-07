import { nextTick, watch } from 'vue';

type Issue = { message: string; path?: readonly (PropertyKey | { key: PropertyKey })[] };
type Result<Output> = { value: Output; issues?: undefined } | { issues: readonly Issue[] };

/** A Zod schema, or one from any other library that follows Standard Schema. */
export type XFormSchema<Input = any, Output = any> = {
    '~standard': { validate: (value: unknown) => Result<Output> | Promise<Result<Output>>; types?: { input: Input; output: Output } };
};

/** The form has to start with every field the schema checks. */
export type XFormFields<Schema extends XFormSchema> = { [Field in keyof NonNullable<Schema['~standard']['types']>['input']]-?: unknown };

export type XFormChecks = {
    /** Checks these fields, or all of them, and shows what is wrong. For the steps of a wizard. */
    check: (...fields: string[]) => Promise<boolean>;
};

type Form = {
    errors: Record<string, string>;
    hasErrors: boolean;
    processing: boolean;
    data: () => object;
    setError: (errors: Record<string, string>) => unknown;
    clearErrors: (...fields: string[]) => unknown;
};

// Groups and switches may not have aria-invalid, so they use data-invalid.
const invalid = '[aria-invalid=true], [data-invalid]';
const focusable = 'input:not([type=hidden], [hidden]), select, textarea, button, a[href], [tabindex]';

/** The first message of each field, under the names Laravel uses, such as items.0.name. */
function messages(issues: readonly Issue[]): Record<string, string> {
    const found: Record<string, string> = {};

    for (const { path = [], message } of issues) {
        found[path.map((part) => String(typeof part === 'object' ? part.key : part)).join('.') || 'form'] ??= message;
    }

    return found;
}

function valueAt(data: unknown, name: string): unknown {
    return name.split('.').reduce<unknown>((value, key) => (value as Record<string, unknown> | null | undefined)?.[key], data);
}

/** The form being sent. Read it before anything async, because the event is gone afterwards. */
function currentForm(): ParentNode {
    const target = typeof window === 'undefined' ? undefined : window.event?.target;

    return (target instanceof Element && target.closest('form')) || document;
}

/** Skips what is behind an open dialog. Returns false when no field shows an error. */
async function focusMistake(root: ParentNode): Promise<boolean> {
    await nextTick();

    const field = [...root.querySelectorAll<HTMLElement>(invalid)].find((element) => !element.closest('[aria-hidden=true], [inert]'));

    (field?.matches(focusable) ? field : field?.querySelector<HTMLElement>(focusable))?.focus();

    return field !== undefined;
}

/**
 * Adds a schema to a form. Fields stay quiet until the first check. After that, a message
 * goes away as soon as its field is right, and one from the server when its field is changed.
 */
export function addValidation<Output>(form: Form, schema: XFormSchema<unknown, Output>) {
    /** Messages that came from the schema. Any others came from the server. */
    let ours: Record<string, string> = {};
    let root: ParentNode | undefined;
    let sending = false;
    let checks = 0;

    async function check(...fields: string[]): Promise<{ value: Output } | undefined> {
        root = currentForm();

        const result = await schema['~standard'].validate(form.data());
        const included = (name: string) => fields.length === 0 || fields.some((field) => name === field || name.startsWith(`${field}.`));
        const found = Object.fromEntries(Object.entries(messages(result.issues ?? [])).filter(([name]) => included(name)));
        const names = Object.keys(found);

        if (names.length === 0 && result.issues === undefined && fields.length === 0) {
            return { value: result.value };
        }

        const outdated = Object.keys(form.errors).filter(included);

        if (outdated.length > 0) {
            form.clearErrors(...outdated);
        }

        if (names.length === 0) {
            return { value: undefined as Output };
        }

        ours = { ...ours, ...found };
        form.setError(found);

        if (!(await focusMistake(root))) {
            console.warn('The form was not sent, and no field shows why:', found);
        }

        return undefined;
    }

    /** Sends once the schema passes. A second click while it is being checked does nothing. */
    async function send(action: (value: Output) => unknown): Promise<void> {
        if (sending) {
            return;
        }

        sending = true;

        let passed: { value: Output } | undefined;

        try {
            passed = await check();
        } finally {
            sending = false;
        }

        if (passed) {
            await action(passed.value);
        }
    }

    const isOurs = (name: string) => name in ours && form.errors[name] === ours[name];

    watch(
        () => form.data(),
        async () => {
            if (!Object.keys(form.errors).some(isOurs)) {
                return;
            }

            const current = ++checks;
            const { issues = [] } = await schema['~standard'].validate(form.data());
            const found = messages(issues);

            if (current !== checks) {
                return;
            }

            for (const name of Object.keys(form.errors).filter(isOurs)) {
                if (found[name] === undefined) {
                    form.clearErrors(name);
                } else if (found[name] !== ours[name]) {
                    ours[name] = found[name];
                    form.setError({ [name]: found[name] });
                }
            }
        },
        { deep: true },
    );

    watch(
        () => ({ ...form.errors }),
        (errors, _, onCleanup) => {
            const stops = Object.keys(errors)
                .filter((name) => !isOurs(name))
                .map((name) =>
                    watch(
                        () => valueAt(form, name),
                        // Emptying a password after a failed try must not hide why it failed.
                        (value) => value !== '' && value !== null && form.clearErrors(name),
                        { deep: true },
                    ),
                );

            onCleanup(() => stops.forEach((stop) => stop()));
        },
    );

    watch(
        () => form.processing,
        (processing) => {
            if (!processing && form.hasErrors && root) {
                void focusMistake(root);
            }
        },
    );

    return { check: async (...fields: string[]) => (await check(...fields)) !== undefined, send };
}
