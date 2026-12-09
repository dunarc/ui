# XChatSources, XChatCitation

The sources an answer used, listed under it, and the numbered citations in the text that point to them.

```vue
<script setup lang="ts">
import { XChatCitation, XChatSources } from '@/components/x/chat-sources';

const unpaid = { url: 'https://example.com/reports/unpaid', title: 'Unpaid invoices' };
const balances = { url: 'https://example.com/reports/balances', title: 'Customer balances' };
const sources = [unpaid, balances];
</script>

<template>
    <div class="flex flex-col gap-3.5">
        <p>Blue Harbour owes the most. <XChatCitation :number="1" :source="unpaid" /> <XChatCitation :number="2" :source="balances" /></p>
        <XChatSources :sources="sources" />
    </div>
</template>
```

XChatResponse adds the citations for you when it is given `sources`: each `[1]` in the text becomes one. XChatMessage reads the sources from the message's `source-url` parts and lists them under the answer.

## Props

| Prop | Purpose |
| --- | --- |
| `sources` | `{ url, title }` for each source, in the order they are numbered |

XChatCitation takes a `number` and a `source`.

## Accessibility

The list is named “Sources”, and each citation is read as “Source 1: Unpaid invoices”, not just a number. Both open the source in a new tab.
