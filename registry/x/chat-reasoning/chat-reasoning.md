# XChatReasoning

The model's thoughts before it answers, in a row that opens.

```vue
<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue';
import { XButton } from '@/components/x/button';
import { XChatReasoning } from '@/components/x/chat-reasoning';

const thoughts = 'Look for invoices past their due date, then add them up for each customer. Blue Harbour has two, so it owes the most.';
const thinking = ref(false);
let timer: ReturnType<typeof setTimeout> | undefined;

function think() {
    thinking.value = true;
    timer = setTimeout(() => (thinking.value = false), 3000);
}

onBeforeUnmount(() => clearTimeout(timer));
</script>

<template>
    <div class="flex flex-col items-start gap-5">
        <XChatReasoning :text="thoughts" :streaming="thinking" />
        <XButton size="sm" severity="secondary" :disabled="thinking" @click="think">Think again</XButton>
    </div>
</template>
```

While `streaming` is on, the row is open and “Thinking” shimmers. When the thinking ends, it closes and says how long it took. People can open it again to read the thoughts, which are shown as Markdown.

## Saved answers

An answer loaded from your database was not timed, so the row reads “Thoughts”. If you saved how long the model thought, pass it in seconds:

```html
<XChatReasoning :text="thoughts" :duration="4" />
```

## Props

| Prop | Purpose | Default |
| --- | --- | --- |
| `text` | The thoughts, in Markdown | |
| `streaming` | Still thinking. Opens the row until the thinking ends | `false` |
| `duration` | Seconds spent thinking, for answers that were not timed here | |
| `v-model:open` | Whether the row is open | |

## Motion

"Thinking" shimmers with XShimmerText while the answer is on its way, and the thoughts open and close smoothly. It follows the `motion` setting in `config.ts`, and stays still when the visitor asks for reduced motion.

## Accessibility

The row is a button that opens with Enter or Space and says whether it is open. The shimmer stands still for people who reduce motion.
