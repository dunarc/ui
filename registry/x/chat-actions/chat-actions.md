# XChatActions

Buttons under an answer: copy it, try again, and thumbs up or down.

```vue
<script setup lang="ts">
import { ref } from 'vue';
import { XChatActions } from '@/components/x/chat-actions';

const feedback = ref<'good' | 'bad' | null>(null);
const tries = ref(0);
</script>

<template>
    <div class="flex flex-col gap-3">
        <p>Three customers owe $4,400.00 in total.</p>
        <XChatActions v-model:feedback="feedback" text="Three customers owe $4,400.00 in total." @retry="tries++" />
        <p role="status" class="text-sm text-muted-foreground">{{ feedback ? `You said this answer was ${feedback}.` : '' }} {{ tries ? `Tried again ${tries} times.` : '' }}</p>
    </div>
</template>
```

XChatMessage shows these under each finished answer. Save the feedback with the message, so you can see which answers people found useful.

## Your own buttons

Put more buttons after the others in the default slot, and hide the ones you do not need:

```html
<XChatActions :text="answer" :retry="false" :rate="false">
    <XButton size="sm" severity="neutral" scheme="ghost" @click="share">Share</XButton>
</XChatActions>
```

## Props

| Prop | Purpose | Default |
| --- | --- | --- |
| `text` | Copied by the copy button. Leave it out to hide the button | |
| `retry` | Shows “Try again” | `true` |
| `rate` | Shows the thumbs | `true` |
| `v-model:feedback` | `good`, `bad` or `null` | `null` |
| `@retry` | Try again was clicked | |

## Accessibility

The buttons are a group named “Answer actions”, each has a name, and the thumbs say whether they are pressed. The copy button reads “Copied” once it is done.
