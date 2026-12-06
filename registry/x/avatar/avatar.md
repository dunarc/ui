# XAvatar

A person's photo, with initials when there is none.

```vue
<script setup lang="ts">
import { XAvatar } from '@/components/x/avatar';
</script>

<template>
    <XAvatar name="Ada Lovelace" :src="user.photo_url" />
    <span class="flex items-center gap-2"><XAvatar decorative size="sm" :name="user.name" />{{ user.name }}</span>
</template>
```

| Prop | Purpose |
| --- | --- |
| `name` | Gives the initials and the accessible name |
| `src` | Photo. Initials show if it is missing or broken |
| `size` | `xs`, `sm`, `md`, `lg` or `xl` |
| `colorful` | A background colour based on the name |
| `decorative` | Set when the name is written beside it |

XAvatarGroup overlaps several, and counts the rest: `<XAvatarGroup :people="[{ name: 'Ada Lovelace', src: null }]" :max="4" />`.
