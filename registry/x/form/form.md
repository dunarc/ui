# useXForm

A form whose Zod rules run in the browser before anything is sent. Use it for every form.

```vue
<script setup lang="ts">
import { z } from 'zod';
import { XButton } from '@/components/x/button';
import { useXForm } from '@/components/x/form';
import { XInput } from '@/components/x/input';
import { XSelect } from '@/components/x/select';

const schema = z.object({
    name: z.string().trim().min(1, 'Enter a name.'),
    email: z.email('Enter a valid email address.'),
    plan: z.string('Choose a plan.'),
});

const form = useXForm(schema, { name: '', email: '', plan: null as string | null });
</script>

<template>
    <form class="flex flex-col gap-5" novalidate @submit.prevent="form.post('/customers')">
        <XInput v-model="form.name" label="Name" :error="form.errors.name" required />
        <XInput v-model="form.email" label="Email" type="email" :error="form.errors.email" required />
        <XSelect v-model="form.plan" label="Plan" :options="plans" :error="form.errors.plan" required />
        <XButton type="submit" :loading="form.processing">Save</XButton>
    </form>
</template>
```

Fields stay quiet until the form is submitted. Then every mistake shows under its field and the first one gets focus. A message goes away as soon as its field is right. Errors from Laravel show in the same place.

**With Inertia** it is Inertia's `useForm`, so `post`, `put`, `reset`, `transform`, `isDirty` and the rest all work. `fields` is an object, not a function. Zod only checks: the form sends what was typed, so use `transform` to change it.

**Without Inertia** send it yourself. `values` has Zod's changes, such as `trim`. `processing` is true until your function finishes:

```ts
const save = () =>
    form.submit(async (values) => {
        const response = await fetch('/api/customers', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(values) });

        if (response.status === 422) {
            form.setError((await response.json()).errors);
        }
    });
```

`isDirty` is true while a field differs from where the form started, as with Inertia. When your function finishes without throwing or setting errors, what it sent becomes the new start, so `isDirty` goes back to false. [XSaveBar](/components/save-bar) shows Discard and Save while it is true.

## Common rules

Write your own message for every rule, because Zod's built-in ones are quite technical. If a field starts as `null`, put the message in the type itself, as with `plan` here:

```ts
const schema = z.object({
    plan: z.string('Choose a plan.'),
    // Optional
    email: z.email('Enter a valid email address.').or(z.literal('')),
    manager_id: z.number().nullable(),
    phone: z
        .string()
        .min(1, 'Enter a phone number.')
        .refine(isPhoneValid, 'Enter a valid phone number.'),
    // Must be ticked. Start it as `false as boolean`
    terms: z.literal(true, 'Accept the terms.'),
});
```

## Comparing two fields

Use `refine`, and set `path` to the field that should show the message. Without a `path`, the message ends up in `form.errors.form`. This check runs after all the other rules have passed.

```ts
schema.refine((data) => data.password === data.password_confirmation, {
    path: ['password_confirmation'],
    message: 'The passwords do not match.',
});
```

## Lists and nested fields

Errors use the same names as in Laravel:

```html
<XInput
    v-for="(item, index) in form.items"
    :key="index"
    v-model="item.name"
    label="Item"
    :error="form.errors[`items.${index}.name`]"
/>
```

## Checking one step

In a form with several steps, such as XWizard, check only the fields on the current step. `check` returns `true` when they're all valid:

```ts
if (await form.check('name', 'email')) {
    step.value++;
}
```

## Server validation

Browser checks can be skipped, so always use the same rules on the server. Some checks only work there anyway, like whether an email address is already taken. Those errors show up under the right field too.
