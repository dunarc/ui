# XChatResponse

An answer written in Markdown, shown as it arrives: bold, lists, quotes, links, tables and code blocks with colours.

```vue
<script setup lang="ts">
import { XChatResponse } from '@/components/x/chat-response';

const answer = `Three customers owe **$4,400.00**. Send reminders to the two that are more than a week late:

1. Blue Harbour, nine days late
2. Acme Ltd, eight days late

| Customer | Owed |
| --- | ---: |
| Blue Harbour | $2,310.00 |
| Acme Ltd | $1,250.00 |

To find them yourself, filter the invoices like this:

\`\`\`php
Invoice::unpaid()->where('due_at', '<', now()->subWeek())->get();
\`\`\``;
</script>

<template>
    <XChatResponse :text="answer" />
</template>
```

Pass the text again each time more of it arrives, and only the changed part of the page updates. HTML in an answer is shown as text and never run, so a model cannot add scripts or forms to your page. Links open in a new tab, and only web, email and page links are kept. Pictures are shown only from `https` addresses.

## Citations

Give it the sources the model used, and a number in square brackets, such as `[1]`, becomes a link to that source. Hovering over it shows the source's name. List the sources under the answer with XChatSources.

```html
<XChatResponse :text="'Blue Harbour owes the most. [1] [2]'" :sources="sources" />
```

## Props

| Prop | Purpose | Default |
| --- | --- | --- |
| `text` | The answer, in Markdown | |
| `sources` | `{ url, title }` for each source, so `[1]` links to the first | |
| `heading-level` | The level a `#` heading in the answer becomes, to fit your page | `3` |

## Accessibility

Headings in an answer start at level 3, so they sit under your page's own headings. Tables keep their header row for screen readers, and wide tables scroll on their own instead of the page.
