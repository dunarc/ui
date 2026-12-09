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
    <div class="w-full max-w-xl">
        <XChatResponse :text="answer" />
    </div>
</template>
