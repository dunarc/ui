# XChatPrompt

The box people type in, with files, a model menu, the microphone and a stop button.

```vue
<script setup lang="ts">
import { ref } from 'vue';
import { XChatPrompt } from '@/components/x/chat-prompt';

const text = ref('');
const model = ref('fast');
const sent = ref('');

function send({ text: words, files }: { text: string; files: File[] }) {
    sent.value = `Sent “${words}”${files.length ? ` with ${files.length} files` : ''}.`;
}
</script>

<template>
    <div class="flex flex-col gap-3">
        <XChatPrompt
            v-model="text"
            v-model:model="model"
            placeholder="Ask about your invoices"
            :models="[
                { value: 'fast', label: 'Fast' },
                { value: 'thorough', label: 'Thorough' },
            ]"
            @submit="send"
        />
        <p role="status" class="text-sm text-muted-foreground">{{ sent }}</p>
    </div>
</template>
```

Enter sends and Shift+Enter starts a new line. On phones the return key makes a new line and the arrow button sends. `@submit` receives `{ text, files }` and empties the box.

## Stop

Pass the chat's `status`. While an answer is arriving, the arrow becomes a stop button:

```html
<XChatPrompt :status="status" @submit="send" @stop="stop()" />
```

## Files

Files can be added with the + button, dropped on the box or pasted, and wait above the text until they are sent. Choose which files the button offers with `accept`, or turn files off with `:attach="false"`. Clicking a picture opens it to draw on before it is sent, with [Image markup](/components/image-markup). Turn that off with `:markup="false"`. The AI SDK takes files as parts, so turn them into parts first:

```ts
import { filesToParts } from '@/components/x/chat-message';

async function send({ text, files }: { text: string; files: File[] }) {
    sendMessage({ text, files: await filesToParts(files) });
}
```

## Speaking

The microphone appears in browsers that turn speech into text, and the words go into the box. For other browsers, give it a `transcribe` function that sends the recording to your server: see [Voice input](/components/voice-input). Turn it off with `:voice="false"`.

## Props

| Prop | Purpose | Default |
| --- | --- | --- |
| `v-model` | The text | |
| `v-model:files` | Files waiting to be sent | `[]` |
| `v-model:model` | The chosen model | |
| `models` | `{ value, label }` for each model. The menu shows when there are some | |
| `status` | The chat's status. `submitted` and `streaming` show the stop button | `ready` |
| `placeholder` | | `Ask anything` |
| `label` | Names the box for screen readers | `Message` |
| `attach` | The + button, and dropping and pasting files | `true` |
| `accept` | Files the + button offers, such as `image/*,.pdf` | |
| `markup` | Clicking a picture opens it to draw on | `true` |
| `voice` | The microphone, where the browser supports it | `true` |
| `transcribe` | Turns a recording into text on your server | |
| `disabled` | | `false` |
| `@submit` | Receives `{ text, files }` | |
| `@stop` | The stop button was clicked | |

## Accessibility

The box has a name, and every button in it has one. Typing in another language with an input method does not send early: Enter only sends once the word is finished. Call `focus()` on a template ref to put the cursor back in the box.
