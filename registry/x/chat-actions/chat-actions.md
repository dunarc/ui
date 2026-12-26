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

## Other ways to try again

With `retries`, “Try again” opens a menu. `@retry` gets the `value` of the way that was chosen, or nothing for a plain second try:

```html
<XChatActions :text="answer" :retries="[{ label: 'Shorter', value: 'shorter' }, { label: 'Another model', value: 'thorough' }]" @retry="(how) => tryAgain(how)" />
```

Give it `versions` and `v-model:version` to go back to earlier answers. [Chat versions](/components/chat-versions) keeps them for you.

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
| `retries` | Other ways to try again, each `{ label, value, icon }` | |
| `rate` | Shows the thumbs | `true` |
| `versions` | How many versions of the answer there are | `1` |
| `v-model:version` | The one that shows, counted from 1 | `1` |
| `label` | Names the buttons for screen readers | `Answer actions` |
| `v-model:feedback` | `good`, `bad` or `null` | `null` |
| `@retry` | Try again was chosen. Receives the `value` of one of `retries`, or nothing | |

## Accessibility

The buttons are a group named “Answer actions”, each has a name, and the thumbs say whether they are pressed. The copy button reads “Copied” once it is done.
