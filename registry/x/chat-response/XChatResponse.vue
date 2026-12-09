<script setup lang="ts">
import type { HTMLAttributes } from 'vue';
import { cn } from '@/components/x/lib/utils';
import { renderMarkdown } from './markdown';
import type { XChatSource } from '@/components/x/chat-sources';

const props = withDefaults(
    defineProps<{
        /** Markdown. It can still be arriving: half-written lines show as plain text until they are complete. */
        text: string;
        /** Numbered sources, so [1] in the text links to the first. */
        sources?: XChatSource[];
        /** Level of a "#" heading in the answer. */
        headingLevel?: number;
        class?: HTMLAttributes['class'];
    }>(),
    { sources: () => [], headingLevel: 3 },
);

// A render function, because the markdown becomes Vue elements. HTML in it is shown as text, never run.
const Markdown = () => renderMarkdown(props.text, { sources: props.sources, headingLevel: props.headingLevel });
</script>

<template>
    <div :class="cn('x-chat-response flex min-w-0 flex-col gap-3 text-[0.9375rem] leading-7 wrap-break-word', props.class)">
        <Markdown />
    </div>
</template>
