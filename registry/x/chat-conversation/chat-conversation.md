# XChatConversation

The scrolling list of messages. It follows new text as it arrives, and stays where the person is when they scroll up to read.

```vue
<script setup lang="ts">
import { useChat } from '@ai-sdk/vue';
import { DefaultChatTransport } from 'ai';
import { XChatConversation } from '@/components/x/chat-conversation';
import { filesToParts, XChatMessage } from '@/components/x/chat-message';
import { XChatPrompt } from '@/components/x/chat-prompt';

const { messages, status, sendMessage, stop } = useChat({
    transport: new DefaultChatTransport({ api: '/chat' }),
});

async function send({ text, files }: { text: string; files: File[] }) {
    sendMessage({ text, files: await filesToParts(files) });
}
</script>

<template>
    <div class="flex h-[32rem] flex-col gap-4">
        <XChatConversation :busy="status === 'streaming'" class="flex-1">
            <p v-if="!messages.length" class="m-auto text-muted-foreground">Ask something to start.</p>
            <XChatMessage
                v-for="(message, index) in messages"
                :key="message.id"
                :message="message"
                :streaming="status !== 'ready' && index === messages.length - 1"
            />
        </XChatConversation>
        <XChatPrompt :status="status" @submit="send" @stop="stop()" />
    </div>
</template>
```

Give it a height, or put it in a column that has one, and it scrolls inside. When the person scrolls up, a button brings back the latest message. To jump there yourself, such as after sending, call `scrollToBottom()` on a template ref.

## Props

| Prop | Purpose | Default |
| --- | --- | --- |
| `busy` | An answer is still arriving | `false` |
| `label` | Names the conversation for screen readers | `Conversation` |
| `content-class` | Classes for the column of messages, such as padding | |

## Accessibility

The conversation is a log that screen readers follow. While `busy` is on, it is marked busy, so an answer is read once it is complete instead of word by word. It can be scrolled with the keyboard, and the button to the latest message is a real button.
