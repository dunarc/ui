# Forms and validation

Your rules run in the browser first. Errors from Laravel then show in the same place.

## Add it

```bash
npx dunarc add form input button
```

## Write a form

Describe the fields with Zod, then pass the rules to useXForm:

```vue
<script setup lang="ts">
import { z } from 'zod';
import { XButton } from '@/components/x/button';
import { useXForm } from '@/components/x/form';
import { XInput } from '@/components/x/input';

const schema = z.object({
    name: z.string().trim().min(1, 'Enter a name.'),
    email: z.email('Enter a valid email address.'),
});

const form = useXForm(schema, { name: '', email: '' });
</script>

<template>
    <form class="flex flex-col gap-5" novalidate @submit.prevent="form.post('/customers')">
        <XInput v-model="form.name" label="Name" :error="form.errors.name" required />
        <XInput v-model="form.email" label="Email" type="email" :error="form.errors.email" required />
        <XButton type="submit" :loading="form.processing">Save</XButton>
    </form>
</template>
```

Fields stay quiet until the form is sent. Then each mistake shows under its field, and the first one gets focus. A message goes away as soon as its field is right.

## Check it on the server

Anyone can skip the check in the browser, so Laravel needs the same rules:

```php
public function rules(): array
{
    return [
        'name' => ['required', 'string', 'max:255'],
        'email' => ['required', 'email', 'unique:customers'],
    ];
}
```

Leave checks such as "already taken" to the server. Its message shows under the same field.

## Without Inertia

Without Inertia you send the form yourself. `processing` is true until your function finishes:

```ts
const save = () =>
    form.submit(async (values) => {
        const response = await fetch('/api/customers', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
            body: JSON.stringify(values),
        });

        if (response.status === 422) {
            form.setError((await response.json()).errors);
        }
    });
```

## Phone, money and files

- XPhoneInput saves full international numbers. In Laravel it also adds a matching rule.
- XMoneyInput saves whole cents, so amounts never lose a cent.
- XFilePicker checks the type and size before sending.
- XWizard splits a long form into steps, and checks each one.

The [form page](/components/form) has the rules for optional fields, lists and passwords.
