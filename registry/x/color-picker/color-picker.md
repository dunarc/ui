# XColorPicker

A color field that opens a picker.

```vue
<script setup lang="ts">
import { XColorPicker } from '@/components/x/color-picker';
</script>

<template>
    <XColorPicker v-model="form.brand_color" label="Brand color" :error="form.errors.brand_color" required />
    <XColorPicker v-model="overlay" label="Overlay" alpha clearable :swatches="['#000000', '#0f766e']" />
</template>
```

| Prop | Purpose |
| --- | --- |
| `v-model` | Lowercase hex, such as `#0f766e`, or `#0f766e80` when see-through. Empty is `''` |
| `alpha` | Adds an opacity slider |
| `swatches` | Quick choices: hex values, or `{ value, label }` to name them. `[]` hides them |
| `clearable` | Adds a clear button |
| `trigger` slot | Your own button in place of the field |
| `name` | Adds a hidden input for native forms |
| `placeholder` | Text while empty. Default `Pick a color` |
| `label`, `hint`, `error`, `required`, `disabled`, `id` | As on XInput. `error` replaces `hint` |

- `v-model` changes while you drag, so a page can preview the color. Cancel and Escape put the old one back.
- Hex, `rgb()` and `hsl()` can all be typed or pasted in the picker. The value is always saved as hex.
- The eyedropper shows only in browsers that have one, such as Chrome and Edge.
- In Laravel validate it with `hex_color`.
