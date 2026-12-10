# XChatConfirmation

Asks for a yes before a tool runs, such as one that sends emails or deletes records.

```vue
<script setup lang="ts">
import { ref } from 'vue';
import { XButton } from '@/components/x/button';
import { XChatConfirmation } from '@/components/x/chat-confirmation';

const answer = ref('');
const send = () => (answer.value = 'Sent.');
const cancel = () => (answer.value = 'Nothing was sent.');
</script>

<template>
    <div class="flex flex-col gap-3">
        <XChatConfirmation
            title="Send 3 payment reminders?"
            description="To Blue Harbour, Acme Ltd and Northwind."
            confirm-label="Send"
            cancel-label="Cancel"
            @confirm="send"
            @cancel="cancel"
        >
            <XButton size="sm" severity="secondary" scheme="outline">Review first</XButton>
        </XChatConfirmation>
        <p role="status" class="text-sm text-muted-foreground">{{ answer }}</p>
    </div>
</template>
```

Put more buttons between the two in the default slot. For something that cannot be undone, add `danger` and the confirm button turns red.

## In a chat

Mark the tool as needing approval on your server. XChatMessage then asks under the tool, with the question you write in `tools`, and `@approve` passes the answer to the AI SDK:

```html
<XChatMessage
    :message="message"
    :tools="{
        sendReminders: {
            title: 'Send reminders',
            icon: Mail,
            approval: (input) => ({
                title: `Send ${input.customers.length} payment reminders?`,
                description: input.customers.join(', '),
                confirmLabel: 'Send',
            }),
        },
    }"
    @approve="addToolApprovalResponse"
/>
```

## Props

| Prop | Purpose | Default |
| --- | --- | --- |
| `title` | The question | |
| `description` | What will happen, in a sentence | |
| `confirm-label` | | `Allow` |
| `cancel-label` | | `Not now` |
| `danger` | A red confirm button, for something that cannot be undone | `false` |
| `loading` | The confirm button waits, such as while the answer is sent | `false` |
| `icon` | An icon component | A shield with a question mark |
| `@confirm`, `@cancel` | Which button was clicked | |

## Accessibility

The question names the group, so screen readers read it before the buttons.
