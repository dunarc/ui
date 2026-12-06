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

Use the default slot instead of `label` when the text has a link.

- Settings that apply at once are an XSwitch, not a checkbox.
- Without a label, pass `aria-label`.
