# XChatVersions

Keeps every answer when someone tries again, and every question when they change it, with arrows to go back to them.

```vue
<script setup lang="ts">
import { useChat } from '@ai-sdk/vue';
import { XChatMessage } from '@/components/x/chat-message';
import { useChatVersions } from '@/components/x/chat-versions';

const { messages, status, regenerate, sendMessage } = useChat();
const { shown, keep, show, of } = useChatVersions(messages, status);

function retry(index: number, how?: string) {
    keep(index);
    regenerate({ messageId: messages.value[index]!.id, body: { how } });
}

function edit(index: number, text: string) {
    keep(index);
    sendMessage({ text, messageId: messages.value[index]!.id });
}
</script>

<template>
    <XChatMessage
        v-for="(message, index) in shown"
        :key="message.id"
        :message="message"
        :streaming="status !== 'ready' && message === messages.at(-1)"
        :editable="status === 'ready'"
        :retries="[{ label: 'Shorter', value: 'shorter' }, { label: 'More detail', value: 'longer' }]"
        v-bind="of(index)"
        @update:version="(version) => show(index, version!)"
        @retry="(how) => retry(index, how)"
        @edit="(text) => edit(index, text)"
    />
</template>
```

Call `keep` with the place of a message just before something takes its place, and show the messages in `shown` in place of the chat's own. Going back to an earlier question brings back its answers and the rest of that chat. While a new answer is being written, people can read the ones before it, and the new one goes on behind them.

The versions live on the page, so they are gone after a reload. To keep them, save each answer on your server.

`useChatVersions` works without the AI SDK too: give it a ref with your list of messages, and a ref with `submitted`, `streaming` or `ready`.

| What it gives | Purpose |
| --- | --- |
| `shown` | The messages to show |
| `keep(index)` | Keeps the chat from this message on as a version |
| `show(index, version)` | Goes to a version, counted from 1 |
| `of(index)` | `{ version, versions }` of a message, for XChatMessage |
| `clear()` | Forgets every version, such as when another chat is opened |

## Choose the better one

XChatChoice shows two answers side by side, for when you want people to choose. `v-model` is the place of the chosen one, from 0. Set `streaming` while the answers arrive:

```vue
<script setup lang="ts">
import { ref } from 'vue';
import { XChatChoice } from '@/components/x/chat-versions';

const chosen = ref<number | null>(null);

const answers = [
    'From 1 February, delivery inside Lagos costs **₦2,500**. Orders you have already placed keep the old price.',
    'Fuel costs us more than it did, so from 1 February delivery inside Lagos will be **₦2,500** instead of ₦2,000. We would rather tell you than cut corners.',
];
</script>

<template>
    <XChatChoice v-model="chosen" :answers="answers" class="w-full max-w-2xl" />
</template>
```

## The arrows on their own

XChatMessage and XChatActions already have the arrows. Use XChatVersions for anything else with versions. With one version it hides, unless you set `always`:

```vue
<script setup lang="ts">
import { ref } from 'vue';
import { XChatVersions } from '@/components/x/chat-versions';

const version = ref(1);
</script>

<template>
    <XChatVersions v-model="version" :total="3" />
</template>
```

## Props

| Prop | Purpose | Default |
| --- | --- | --- |
| `v-model` | The version, counted from 1 | `1` |
| `total` | How many there are | |
| `always` | Shows it for one version too | `false` |
| `labels` | `group`, `previous`, `next` and `progress` | |

XChatChoice takes `answers`, `streaming`, `labels` and `v-model`.

## Accessibility

The arrows are a named group, and a screen reader hears the number as it changes. At either end the arrow stays focusable, so the keyboard does not lose its place.
