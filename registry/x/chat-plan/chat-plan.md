# XChatPlan

The steps of a longer task, and which one is being done.

```vue
<script setup lang="ts">
import { XChatPlan } from '@/components/x/chat-plan';
</script>

<template>
    <XChatPlan
        title="Close November"
        :steps="[
            { title: 'Match bank payments', status: 'done' },
            { title: 'Find unpaid invoices', status: 'done' },
            { title: 'Write the reminders', status: 'running' },
            { title: 'Create the report' },
        ]"
    />
</template>
```

Each step is `pending`, `running`, `done` or `failed`, and the count at the top says how many are done. Models that plan send their steps in a tool's output or as a part of your own. Pass them in as they change.

## Props

| Prop | Purpose |
| --- | --- |
| `title` | What the task is |
| `steps` | `{ title, status }` for each step |

## Accessibility

The plan is a section named by its title. Each step says whether it is done, and the current one is marked as the current step. The spinner stands still for people who reduce motion.
