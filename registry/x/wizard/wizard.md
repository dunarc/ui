# XWizard

A long form split into steps, with progress and Back and Continue buttons.

```vue
<script setup lang="ts">
import { useXForm } from '@/components/x/form';
import { XWizard, type XWizardStep } from '@/components/x/wizard';

const steps = [{ value: 'company', title: 'Your company' }, { value: 'team', title: 'Invite your team', optional: true }];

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

Each step gets a slot named after its `value`. The wizard is already a `<form>`, so do not put it inside another one. Continue and Enter both move on, and the last step's button sends `@submit`.

## Steps as bars

By default each step is a bar with its number and title. Only the steps already finished can be pressed, to go back to them.

```vue
<script setup lang="ts">
import { ref } from 'vue';
import { XInput } from '@/components/x/input';
import { XWizard } from '@/components/x/wizard';

const step = ref('company');
const company = ref('');
const email = ref('');
const steps = [
    { value: 'company', title: 'Your company' },
    { value: 'team', title: 'Your team' },
    { value: 'plan', title: 'Plan' },
];
</script>

<template>
    <XWizard v-model="step" class="w-full max-w-xl" :steps="steps" submit-label="Create account">
        <template #company><XInput v-model="company" label="Company name" /></template>
        <template #team><XInput v-model="email" label="Email of a teammate" type="email" /></template>
        <template #plan><p class="text-sm">You start on the free plan, and can change it at any time.</p></template>
    </XWizard>
</template>
```

## Numbered steps

`indicator="numbers"` shows circles joined by a line. A finished step gets a check, and the line fills in up to the current step. It suits short flows, such as a checkout.

```vue
<script setup lang="ts">
import { ref } from 'vue';
import { XInput } from '@/components/x/input';
import { XWizard } from '@/components/x/wizard';

const step = ref('address');
const address = ref('');
const steps = [
    { value: 'cart', title: 'Cart' },
    { value: 'address', title: 'Address' },
    { value: 'delivery', title: 'Delivery' },
    { value: 'payment', title: 'Payment' },
];
</script>

<template>
    <XWizard v-model="step" class="w-full max-w-xl" :steps="steps" indicator="numbers" submit-label="Pay ₦45,000">
        <template #cart><p class="text-sm">Two bags of rice and a crate of eggs.</p></template>
        <template #address><XInput v-model="address" label="Delivery address" /></template>
        <template #delivery><p class="text-sm">Delivered on Thursday, between 9 and 12.</p></template>
        <template #payment><p class="text-sm">You pay by card on the next page.</p></template>
    </XWizard>
</template>
```

## Steps down the side

`orientation="vertical"` lists the steps down the left, with the step beside them. It suits a long setup with many steps, as the titles have room. On phones it shows the progress bar like any wizard.

```vue
<script setup lang="ts">
import { ref } from 'vue';
import { XInput } from '@/components/x/input';
import { XWizard } from '@/components/x/wizard';

const step = ref('company');
const company = ref('');
const email = ref('');
const steps = [
    { value: 'company', title: 'Your company' },
    { value: 'team', title: 'Your team' },
    { value: 'plan', title: 'Plan' },
];
</script>

<template>
    <XWizard v-model="step" class="w-full max-w-2xl" :steps="steps" orientation="vertical" submit-label="Create account">
        <template #company><XInput v-model="company" label="Company name" /></template>
        <template #team><XInput v-model="email" label="Email of a teammate" type="email" /></template>
        <template #plan><p class="text-sm">You start on the free plan, and can change it at any time.</p></template>
    </XWizard>
</template>
```

## Check each step

`before-next` runs before the wizard moves on. Return `false` to stay on the step, such as when a field is empty. It can be async, so it can wait for the server, and the button spins while it runs. With XForm, `form.check('name')` checks only that step's fields.

```vue
<script setup lang="ts">
import { ref } from 'vue';
import { XInput } from '@/components/x/input';
import { XWizard, type XWizardStep } from '@/components/x/wizard';

const step = ref('company');
const company = ref('');
const error = ref('');
const steps = [
    { value: 'company', title: 'Your company' },
    { value: 'done', title: 'All set' },
];

function check(current: XWizardStep): boolean {
    error.value = current.value === 'company' && !company.value.trim() ? 'Enter your company name.' : '';

    return !error.value;
}
</script>

<template>
    <XWizard v-model="step" class="w-full max-w-xl" :steps="steps" :before-next="check">
        <template #company><XInput v-model="company" label="Company name" :error="error" /></template>
        <template #done><p class="text-sm">{{ company }} is ready.</p></template>
    </XWizard>
</template>
```

## Review before finishing

A last step that lists every answer catches mistakes before they are sent. Each Edit button sets `v-model` to its step, and the wizard moves focus to that step's title.

```vue
<script setup lang="ts">
import { reactive, ref } from 'vue';
import { XButton } from '@/components/x/button';
import { XInput } from '@/components/x/input';
import { XWizard } from '@/components/x/wizard';

const step = ref('review');
const answers = reactive({ company: 'Kola Foods Ltd', team: 'ada@example.com', plan: 'Business, yearly' });
const steps = [
    { value: 'company', title: 'Company' },
    { value: 'team', title: 'Team' },
    { value: 'plan', title: 'Plan' },
    { value: 'review', title: 'Check and finish' },
];
</script>

<template>
    <XWizard v-model="step" class="w-full max-w-xl" :steps="steps" submit-label="Create account">
        <template #company><XInput v-model="answers.company" label="Company name" /></template>
        <template #team><XInput v-model="answers.team" label="Email of a teammate" type="email" /></template>
        <template #plan><XInput v-model="answers.plan" label="Plan" /></template>
        <template #review>
            <dl class="divide-y divide-border rounded-lg border border-border text-sm">
                <div v-for="item in steps.slice(0, -1)" :key="item.value" class="flex items-center gap-3 px-4 py-2">
                    <dt class="w-20 shrink-0 text-muted-foreground">{{ item.title }}</dt>
                    <dd class="flex min-w-0 flex-1 items-center justify-between gap-3">
                        <span class="truncate">{{ answers[item.value as keyof typeof answers] }}</span>
                        <XButton scheme="link" :aria-label="`Edit ${item.title}`" @click="step = item.value">Edit</XButton>
                    </dd>
                </div>
            </dl>
        </template>
    </XWizard>
</template>
```

## A step people can skip

A step with `optional: true` gets a Skip button. Skipping moves on without running `before-next`, and sends `@skip` with the step, so you can clear what was typed. `skip-label` changes the text.

```vue
<script setup lang="ts">
import { ref } from 'vue';
import { XInput } from '@/components/x/input';
import { XWizard } from '@/components/x/wizard';

const step = ref('team');
const email = ref('');
const steps = [
    { value: 'company', title: 'Your company' },
    { value: 'team', title: 'Invite your team', description: 'You can do this later.', optional: true },
    { value: 'plan', title: 'Plan' },
];
</script>

<template>
    <XWizard v-model="step" class="w-full max-w-xl" :steps="steps" submit-label="Create account" @skip="email = ''">
        <template #company><p class="text-sm">Kola Foods Ltd</p></template>
        <template #team><XInput v-model="email" label="Email of a teammate" type="email" /></template>
        <template #plan><p class="text-sm">You start on the free plan, and can change it at any time.</p></template>
    </XWizard>
</template>
```

## On phones

Below the `md` breakpoint the steps become "Step 2 of 4" and a progress bar, as there is no room for titles side by side. The buttons share the width at the bottom. This happens in every look, including `orientation="vertical"`, so there is nothing to set.

## When the server finds a problem

Laravel checks the whole form when it is sent, so an error can belong to a step the person finished a while ago. Mark that step with `invalid: true` and set `v-model` to the first one. The step turns red with "Has a problem", and the steps after it stay finished. Press Create account here to see it:

```vue
<script setup lang="ts">
import { computed, reactive, ref } from 'vue';
import { XInput } from '@/components/x/input';
import { XWizard, type XWizardStep } from '@/components/x/wizard';

const step = ref('plan');
const loading = ref(false);
const form = reactive({ name: 'Kola Foods Ltd', email: 'ada@example.com', plan: 'Business' });
const errors = ref<Record<string, string>>({});

/** The step that holds each field. */
const stepOf: Record<string, string> = { name: 'company', email: 'team', plan: 'plan' };

const steps = computed(() =>
    [
        { value: 'company', title: 'Your company' },
        { value: 'team', title: 'Your team' },
        { value: 'plan', title: 'Plan' },
    ].map((item) => ({ ...item, invalid: Object.keys(errors.value).some((field) => stepOf[field.split('.')[0]!] === item.value) })),
);

function showErrors(found: Record<string, string>): void {
    errors.value = found;
    step.value = steps.value.find((item) => item.invalid)?.value ?? step.value;
}

/** Moving on clears the errors of the step that was fixed. */
function clear(current: XWizardStep): void {
    errors.value = Object.fromEntries(Object.entries(errors.value).filter(([field]) => stepOf[field.split('.')[0]!] !== current.value));
}

// Stands in for the request to Laravel, which answers with this error.
function submit(): void {
    loading.value = true;
    setTimeout(() => {
        loading.value = false;
        showErrors({ name: 'A company with this name already has an account.' });
    }, 800);
}
</script>

<template>
    <XWizard v-model="step" class="w-full max-w-xl" :steps="steps" :before-next="clear" :loading="loading" submit-label="Create account" @submit="submit">
        <template #company><XInput v-model="form.name" label="Company name" :error="errors.name" /></template>
        <template #team><XInput v-model="form.email" label="Email of a teammate" type="email" :error="errors.email" /></template>
        <template #plan><XInput v-model="form.plan" label="Plan" :error="errors.plan" /></template>
    </XWizard>
</template>
```

In a Laravel app the rules live in the controller, as usual:

```php
public function store(Request $request)
{
    $request->validate([
        'name' => ['required', 'string', 'max:255', 'unique:companies'],
        'emails.*' => ['email'],
        'plan' => ['required', 'in:starter,business'],
    ]);

    // ...
}
```

With Inertia and XForm, `form.errors` already holds Laravel's messages, so the steps can be worked out from it, and `onError` opens the first step with a problem:

```ts
const steps = computed(() => allSteps.map((item) => ({ ...item, invalid: Object.keys(form.errors).some((field) => stepOf[field.split('.')[0]!] === item.value) })));

function submit() {
    form.post('/register', { onError: () => (step.value = steps.value.find((item) => item.invalid)?.value ?? step.value) });
}
```

## Steps on separate pages

When each step is its own page, such as an import that saves between steps, XWizardSteps shows the steps by themselves in one line. Give it the steps and the current one: the steps before it get a check. Set `complete` on the last page once it has finished, so every step is checked.

```vue
<script setup lang="ts">
import { ref } from 'vue';
import { XWizardSteps } from '@/components/x/wizard';

const steps = [
    { value: 'upload', title: 'Upload' },
    { value: 'match', title: 'Match columns' },
    { value: 'preview', title: 'Preview' },
    { value: 'done', title: 'Done' },
];
const current = ref('preview');
</script>

<template>
    <XWizardSteps :steps="steps" :current="current" clickable @select="current = $event.value" />
</template>
```

With `clickable`, done steps are buttons that send `select`, so people can go back to them. In an Inertia app, visit that step's page there.

## Props

| Prop | Purpose | Default |
| --- | --- | --- |
| `steps` | `{ value, title, description?, optional?, invalid? }[]`. Each gets a slot named after its value | |
| `v-model` | The current step's value | The first step |
| `indicator` | `bars`, or `numbers` for circles joined by a line | `bars` |
| `orientation` | `horizontal`, or `vertical` for the steps down the side | `horizontal` |
| `before-next` | Checks the step. Return `false` to stay on it. Can be async | |
| `loading` | The final submit is running | `false` |
| `next-label`, `back-label`, `submit-label` | Button text | `Continue`, `Back`, `Finish` |
| `skip-label` | Text of the button on an optional step | `Skip` |
| `invalid-label` | Text beside a step marked invalid | `Has a problem` |
| `@submit` | The last step passed `before-next` | |
| `@skip` | Receives the step that was skipped | |

XWizardSteps takes these:

| Prop | Purpose | Default |
| --- | --- | --- |
| `steps` | `{ value, title, invalid? }[]` | |
| `current` | The current step's value. Steps before it are done | |
| `complete` | Checks every step, such as once the last page has finished | `false` |
| `clickable` | Done steps are buttons that send `@select` with the step | `false` |

## Accessibility

The steps are a list named "Steps", and the current one is marked as the current step, in XWizard and in XWizardSteps. Finished steps are buttons, and their check is read as "done". A step marked `invalid` says "Has a problem" in words as well as in red. When the step changes, focus moves to its title, so keyboard and screen reader users start reading at the top of the new step. On phones the progress bar is named "Steps" and says how far along it is.

## Motion

The bars, circles and the line between them change colour at the speed of the `motion` setting in `config.ts`, and at once when the visitor asks for reduced motion. The steps themselves change at once, without a slide, so focus can move straight to the new title.
