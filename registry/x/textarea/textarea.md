# XTextarea

Multi-line text with its label, hint and error.

```vue
<script setup lang="ts">
import { XTextarea } from '@/components/x/textarea';
</script>

<template>
    <XTextarea v-model="notes" label="Notes" :rows="3" autosize :error="errors.notes" />
</template>
```

| Prop | Purpose |
| --- | --- |
| `v-model` | String |
| `rows` | Starting height, default 4 |
| `autosize` | Grow with the text. Browsers without support keep a normal scrolling box |
| `label`, `hint`, `error`, `required`, `disabled`, `id` | As on XInput. `error` replaces `hint` |

Other attributes, such as `maxlength`, go to the `<textarea>`.
