# XWizard

A long form split into steps, with progress and Back and Continue buttons.

```vue
<script setup lang="ts">
import { useXForm } from '@/components/x/form';
import { XWizard, type XWizardStep } from '@/components/x/wizard';

const steps = [{ value: 'company', title: 'Your company' }, { value: 'team', title: 'Invite your team', description: 'You can skip this.' }];

const form = useXForm(schema, { name: '', emails: [] as string[] });

function check(step: XWizardStep) {
    return step.value === 'company' ? form.check('name') : form.check('emails');
}
</script>

<template>
    <XWizard v-model="step" :steps="steps" :before-next="check" :loading="form.processing" submit-label="Create account" @submit="form.post('/register')">
        <template #company><XInput v-model="form.name" label="Company name" :error="form.errors.name" /></template>
        <template #team><InviteFields v-model="form.emails" /></template>
    </XWizard>
</template>
```

| Prop | Purpose |
| --- | --- |
| `steps` | `{ value, title, description? }`. Each gets a slot named after its value |
| `v-model` | The current step |
| `before-next` | Check the step. Return `false` to stay on it. Can be async |
| `loading` | The final submit is running |
| `next-label`, `back-label`, `submit-label` | Button text |

It is already a `<form>`, so do not nest one. Only finished steps can be clicked. When the server returns errors, set `v-model` to the step with the first one.
