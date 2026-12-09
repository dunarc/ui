# XChatSuggestions

Questions people can ask with one tap, such as when a chat is empty or after an answer.

```vue
<script setup lang="ts">
import { ref } from 'vue';
import { XChatSuggestions } from '@/components/x/chat-suggestions';

const asked = ref('');
const ask = (question: string) => (asked.value = `You asked: ${question}`);
</script>

<template>
    <div class="flex flex-col gap-3">
        <XChatSuggestions :suggestions="['Draft a reminder', 'Who pays late most often?', 'Show it by month']" @select="ask" />
        <p role="status" class="text-sm text-muted-foreground">{{ asked }}</p>
    </div>
</template>
```

On phones they stay in one row that scrolls sideways, so they never push the conversation up. Add `disabled` while an answer is arriving.

## Props

| Prop | Purpose | Default |
| --- | --- | --- |
| `suggestions` | The questions | |
| `disabled` | While an answer is arriving | `false` |
| `label` | Names the group for screen readers | `Suggestions` |
| `@select` | Receives the question | |

## Accessibility

The suggestions are buttons in a named group, and they keep the order they are read in.
