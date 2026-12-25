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
| `shape` | `circle`, or `square` for things that are not people |
| `colorful` | A background colour based on the name |
| `color` | Any CSS colour for the initials, on a light tint of it. Wins over `colorful` |
| `decorative` | Set when the name is written beside it |

XAvatarGroup overlaps several, and counts the rest: `<XAvatarGroup :people="[{ name: 'Ada Lovelace', src: null }]" :max="4" />`.

## Square, in a colour

A project, a team or a company reads better as a square. Give it the record's own colour, and the initials take it on a light tint.

```vue
<script setup lang="ts">
import { XAvatar } from '@/components/x/avatar';

const projects = [
    { name: 'Brand refresh', key: 'HAL-142', color: '#1F6FCF' },
    { name: 'Mobile app v2', key: 'HAL-139', color: '#00876C' },
    { name: 'Lagos launch', key: 'HAL-137', color: '#C9541A' },
];
</script>

<template>
    <ul class="flex flex-col gap-3">
        <li v-for="project in projects" :key="project.key" class="flex items-center gap-3">
            <XAvatar :name="project.name" shape="square" :color="project.color" decorative />
            <span class="flex flex-col">
                <span class="text-sm font-medium">{{ project.name }}</span>
                <span class="font-mono text-xs text-muted-foreground">{{ project.key }}</span>
            </span>
        </li>
    </ul>
</template>
```
