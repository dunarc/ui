# XChatTool

A tool the model used, such as a search in your database, with how it is going.

```vue
<script setup lang="ts">
import { Cloud, Mail, Search } from '@dunarc/icons';
import { XChatTool } from '@/components/x/chat-tool';
</script>

<template>
    <div class="flex flex-col gap-2.5">
        <XChatTool title="Search invoices" :icon="Search" state="output-available" :input="{ status: 'unpaid' }" :output="{ found: 3 }" />
        <XChatTool title="Write reminders" :icon="Mail" state="input-available" />
        <XChatTool title="Get exchange rates" :icon="Cloud" state="output-error" error="The rates service did not answer." />
    </div>
</template>
```

Each tool shows its name, an icon and its state. Opening it shows what the model sent and what came back.

## From a message

Pass a tool part from the AI SDK as it is. Its name is put into plain words, so `searchInvoices` reads “Search invoices”:

```html
<XChatTool :part="part" :icon="Search" />
```

XChatMessage does this for every tool in a message. Give the tools better names and icons with its `tools` prop.

## Props

| Prop | Purpose | Default |
| --- | --- | --- |
| `part` | A tool part from the AI SDK. Fills in the props below | |
| `title` | The tool's name | From the part |
| `icon` | An icon component | Wrench |
| `state` | Where the tool is, in the AI SDK's words | |
| `input` | What the model sent the tool | |
| `output` | What the tool sent back | |
| `error` | Why the tool failed | |

| State | Shows |
| --- | --- |
| `input-streaming`, `input-available` | Running, with a spinner |
| `approval-requested` | Waiting for you |
| `output-available` | Done |
| `output-error` | Failed |
| `output-denied` | Not allowed |

## Accessibility

The row is a button that opens with Enter or Space, and the state is written out, not only shown by colour. The spinner stands still for people who reduce motion.
