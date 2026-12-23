# XProgress

How far along something is.

```vue
<script setup lang="ts">
import { XProgress } from '@/components/x/progress';
</script>

<template>
    <XProgress :value="64" label="Uploading contract.pdf" />
</template>
```

| Prop | Purpose |
| --- | --- |
| `value`, `max` | Default `max` is 100 |
| `tone` | `primary`, `success` or `danger` |
| `color` | Any CSS colour in place of the tone, such as a project's own |
| `size` | `sm` or `md` |
| `variant` | `bar`, `ring` for a circle beside a figure, or `blocks` for one block per unit |
| `active` | A moving shine while work is running |
| `label` | Required. Read by screen readers |

When you do not know how long it will take, use XLoader.

## Ring

`variant="ring"` draws a circle that fills as the value grows, for a tile or a summary beside a figure. `size` makes it 2rem or 3rem across, and anything in the default slot sits in the middle.

```vue
<script setup lang="ts">
import { XProgress } from '@/components/x/progress';
</script>

<template>
    <div class="flex items-center gap-3.5">
        <XProgress variant="ring" :value="72" label="Brand refresh, done" />
        <span class="flex flex-col gap-0.5">
            <span class="text-xs text-muted-foreground">Progress</span>
            <span class="font-mono text-xl font-medium">72%</span>
        </span>
    </div>
</template>
```

## Blocks

`variant="blocks"` draws one block for each unit of `max`, filled up to `value`, for things counted one by one, such as seats in a plan. Keep `max` small enough for the blocks to stay readable, about 40 at most.

```vue
<script setup lang="ts">
import { XProgress } from '@/components/x/progress';
</script>

<template>
    <div class="flex w-56 flex-col gap-2.5 rounded-card border border-border p-3.5">
        <div class="flex items-baseline justify-between text-[0.8125rem]">
            <span class="font-medium">Seats</span>
            <span class="font-mono text-muted-foreground">8 / 10</span>
        </div>
        <XProgress variant="blocks" :value="8" :max="10" label="Seats used" />
        <span class="text-[0.8125rem] text-muted-foreground">2 left on Pro</span>
    </div>
</template>
```

## Own colours

Give `color` any CSS colour to fill the bar with it in place of a tone, such as each project's own colour in a list of the busiest:

```vue
<script setup lang="ts">
import { XProgress } from '@/components/x/progress';

const projects = [
    { name: 'Brand refresh', count: 18, color: '#257de0' },
    { name: 'Mobile app v2', count: 13, color: '#00a888' },
    { name: 'Lagos launch', count: 7, color: '#e0662b' },
];
</script>

<template>
    <ul class="flex w-full max-w-xs flex-col gap-3.5">
        <li v-for="project in projects" :key="project.name" class="flex flex-col gap-1.5">
            <span class="flex items-center gap-2 text-sm">
                <span class="flex-1">{{ project.name }}</span>
                <span class="font-mono text-xs text-muted-foreground">{{ project.count }}</span>
            </span>
            <XProgress :value="project.count" :max="18" :color="project.color" size="sm" :label="`${project.name}, ${project.count} lines`" />
        </li>
    </ul>
</template>
```

## Motion

The bar moves smoothly to its new value. It follows the `motion` setting in `config.ts`, and stays still when the visitor asks for reduced motion. To keep one bar still, put it inside an element with `data-motion="none"`.
