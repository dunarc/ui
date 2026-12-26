# XChatMessage

One message in a chat. It shows the message's parts in order: text as Markdown, reasoning, tools, files, and sources under the answer.

```vue
<script setup lang="ts">
import { Search } from '@dunarc/icons';
import { XChatMessage, type XChatUIMessage } from '@/components/x/chat-message';

const messages: XChatUIMessage[] = [
    { id: '1', role: 'user', parts: [{ type: 'text', text: 'Which customers still owe us money?' }] },
    {
        id: '2',
        role: 'assistant',
        parts: [
            { type: 'reasoning', text: 'Look for invoices past their due date.', state: 'done' },
            { type: 'tool-searchInvoices', toolCallId: 't1', state: 'output-available', input: { status: 'unpaid' }, output: { found: 3 } },
            { type: 'text', text: 'Three customers owe **$4,400.00** in total. Blue Harbour owes the most. [1]' },
            { type: 'source-url', sourceId: 's1', url: 'https://example.com/reports/unpaid', title: 'Unpaid invoices' },
        ],
    },
];
</script>

<template>
    <div class="flex flex-col gap-6">
        <XChatMessage v-for="message in messages" :key="message.id" :message="message" :tools="{ searchInvoices: { title: 'Search invoices', icon: Search } }" />
    </div>
</template>
```

A message has an `id`, a `role` of `user` or `assistant`, and a list of `parts`, the same shape as the [AI SDK](https://ai-sdk.dev)'s, so the messages from `useChat` can be passed in as they are. Messages you saved in your own database work too, once they have this shape. Pictures in a message open large when they are clicked, with [Image markup](/components/image-markup) in its read-only mode.

## Tools

Each tool part shows as XChatTool. Its name is put into plain words, so `searchInvoices` reads “Search invoices”. Give the tools better names and icons with `tools`, by the tool's name:

```html
<XChatMessage :message="message" :tools="{ searchInvoices: { title: 'Search invoices', icon: Search } }" />
```

When a tool waits for approval, the message asks under it with XChatConfirmation. Write the question in the tool's `approval`, and pass `@approve` to the AI SDK:

```html
<XChatMessage
    :message="message"
    :tools="{
        sendReminders: {
            title: 'Send reminders',
            icon: Mail,
            approval: (input) => ({ title: `Send ${input.customers.length} payment reminders?`, confirmLabel: 'Send' }),
        },
    }"
    @approve="addToolApprovalResponse"
/>
```

A tool can also ask the person something and wait for the answer. Set `question: true` on it, and its input shows as [XChatQuestion](/components/chat-question) in place of the tool. `@answer` gives the answers and the part, for the AI SDK's `addToolOutput`:

```html
<XChatMessage
    :message="message"
    :tools="{ askQuestions: { question: true } }"
    @answer="(answers, part) => addToolOutput({ tool: 'askQuestions', toolCallId: part.toolCallId, output: answers })"
/>
```

## While it streams

Pass `streaming` to the last message while its answer is arriving. Until the first words come, it reads “Working on it”. The buttons under the answer wait until it is done.

```html
<XChatMessage
    v-for="(message, index) in messages"
    :key="message.id"
    :message="message"
    :streaming="status !== 'ready' && index === messages.length - 1"
    @retry="regenerate()"
/>
```

## Your own parts

Parts the message does not know, such as data parts you send from your server, go to the `part` slot. Replace the buttons under an answer with the `actions` slot, or turn them off with `:actions="false"`.

```html
<XChatMessage :message="message">
    <template #part="{ part }">
        <InvoiceCard v-if="part.type === 'data-invoice'" :invoice="part.data" />
    </template>
</XChatMessage>
```

## Props

| Prop | Purpose | Default |
| --- | --- | --- |
| `message` | A message with `id`, `role` and `parts` | |
| `streaming` | This answer is still arriving. The buttons wait until it is done | `false` |
| `tools` | `{ title, icon, approval, question }` for each tool, by its name | |
| `actions` | Copy, try again and the thumbs under an answer | `true` |
| `v-model:feedback` | `good`, `bad` or `null` | `null` |
| `author` | Read before the message by screen readers | `You` or `Assistant` |
| `@approve` | A confirmation was answered. Receives `{ id, approved }` | |
| `@answer` | A tool's questions were answered. Receives the answers and the part | |
| `@retry` | Try again was clicked | |

Leave out `message`, give a `role`, and write the inside yourself in the default slot.

## Accessibility

Each message starts with who wrote it, for screen readers. Everything inside follows the reading order of the parts.
