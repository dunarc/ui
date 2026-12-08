# XInput

Single-line text input with its label, hint and error.

```vue
<script setup lang="ts">
import { XInput } from '@/components/x/input';
</script>

<template>
    <XInput v-model="email" label="Email" type="email" autocomplete="email" :error="errors.email" required />
    <XInput v-model="password" label="Password" type="password" autocomplete="current-password" />
    <XInput v-model="search" aria-label="Search" placeholder="Search">
        <template #leading><Search :stroke-width="1.5" /></template>
    </XInput>
</template>
```

| Prop | Purpose |
| --- | --- |
| `v-model` | The value. Typing always gives a string |
| `label`, `hint`, `error` | Text. `error` replaces `hint` |
| `type` | Any text type. `password` adds a show and hide button |
| `required`, `disabled`, `autofocus`, `id` | As expected. `required` marks the field but does not validate |
| `class` | Applied to the input |

Slots: `leading` and `trailing` for one icon each, sized for you, and `label-aside`. Other attributes and listeners go to the `<input>`. Call `focus()` through a template ref.

## Labels

Every input needs a `label`. Where there's no room for one, such as in a search box, use an `aria-label`. A placeholder isn't enough, because it disappears as soon as someone starts typing.

```html
<XInput v-model="email" label="Email" placeholder="ada@example.com" />
<XInput v-model="search" aria-label="Search customers" placeholder="Search" />
```
