import { useForm, type InertiaForm } from '@inertiajs/vue3';
import { addValidation, type XFormChecks, type XFormFields, type XFormSchema } from './validation';

export type XForm<Fields extends object> = InertiaForm<Fields> & XFormChecks;

/** Inertia's useForm with a schema, which has to pass before anything is sent. */
export function useXForm<Schema extends XFormSchema, Fields extends object>(schema: Schema, fields: Fields & XFormFields<Schema>): XForm<Fields> {
    const form = (useForm as unknown as (fields: Fields) => XForm<Fields>)(fields);
    const submit = form.submit as (...args: unknown[]) => void;
    const { check, send } = addValidation(form as unknown as Parameters<typeof addValidation>[0], schema);

    // post, put, patch and delete all go through submit.
    return Object.assign(form, { check, submit: (...args: unknown[]) => void send(() => submit.apply(form, args)) });
}
