# XSwitch

A setting that takes effect immediately.

```vue
<script setup lang="ts">
import { XSwitch } from '@/components/x/switch';
</script>

<template>
    <XSwitch v-model="emails" label="Email notifications" hint="One summary a day" reverse />
</template>
```

| Prop | Purpose |
| --- | --- |
| `v-model` | Boolean |
| `reverse` | Settings row: text on the left, switch on the right |
| `label`, `hint`, `error`, `disabled`, `id` | As on XInput |

For a choice that is saved with a form, use XCheckbox.

## Motion

The thumb slides across with a small spring. It follows the `motion` setting in `config.ts`, and stays still when the visitor asks for reduced motion. To keep one switch still, put it inside an element with `data-motion="none"`.
