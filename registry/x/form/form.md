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

**In plain Vue** send it yourself. `values` has Zod's changes, such as `trim`. `processing` is true until your function finishes:

```ts
const save = () =>
    form.submit(async (values) => {
        const response = await fetch('/api/customers', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(values) });

        if (response.status === 422) {
            form.setError((await response.json()).errors);
        }
    });
```

## Rules

- Always validate on the server too, with the same rules. Anyone can skip the browser check. Leave "already taken" and similar checks to the server.
- Write a message for every rule. Zod's own messages are technical. For an empty field that starts as `null`, the message goes in the type: `z.string('Choose a plan.')`.
- Optional fields: `z.email('Enter a valid email address.').or(z.literal(''))`, or `.nullable()` when the empty value is `null`.
- Phone: `z.string().min(1, 'Enter a phone number.').refine(isPhoneValid, 'Enter a valid phone number.')`.
- Must be ticked: `z.literal(true, 'Accept the terms.')`, with the field as `false as boolean`.
- Lists and nested fields use Laravel's names: `form.errors['items.0.name']`.
- A rule that compares two fields needs a `path`, or its message goes to `form.errors.form`. It runs once the other rules pass:

```ts
schema.refine((data) => data.password === data.password_confirmation, { path: ['password_confirmation'], message: 'The passwords do not match.' });
```

`await form.check('name', 'email')` checks only those fields and returns `true` or `false`. Use it for the steps of XWizard.
