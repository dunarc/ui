# XCheckbox

One yes or no choice, or agreeing to something.

```vue
<script setup lang="ts">
import { XCheckbox } from '@/components/x/checkbox';
</script>

<template>
    <XCheckbox v-model="agreed" label="I agree to the terms" :error="errors.agreed" required />
    <XCheckbox v-model="all" label="Select all" hint="Applies to this page" />
</template>
```

| Prop | Purpose |
| --- | --- |
| `v-model` | `true`, `false`, or `'indeterminate'` when only some children are checked |
| `label`, `hint`, `error`, `required`, `disabled`, `id` | As on XInput |
| `name`, `value` | Passed through for native forms |

## Label with a link

Use the default slot instead of `label`:

```html
<XCheckbox v-model="agreed">
    I agree to the <XLink underline href="/terms">terms</XLink>
</XCheckbox>
```

## Without a label

In a table there's often no room for text. Add an `aria-label` so screen readers know what the checkbox is for:

```html
<XCheckbox v-model="selected" aria-label="Select invoice 1042" />
```

## Checkbox or switch?

A checkbox waits until the form is saved. If the setting should apply immediately, use XSwitch.

## Motion

The tick draws itself when the box is checked. It does not play when the page loads. It follows the `motion` setting in `config.ts`, and stays still when the visitor asks for reduced motion. To keep one checkbox still, put it inside an element with `data-motion="none"`.
