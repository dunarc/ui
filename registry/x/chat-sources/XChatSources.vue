<script setup lang="ts">
import type { HTMLAttributes } from 'vue';
import { focusClass } from '@/components/x/lib/control';
import { cn } from '@/components/x/lib/utils';
import type { XChatSource } from './types';
import XIcon from '@/components/x/lib/XIcon.vue';

const props = defineProps<{ sources: XChatSource[]; class?: HTMLAttributes['class'] }>();

const hostOf = (url: string) => {
    try {
        return new URL(url).hostname.replace(/^www\./, '');
    } catch {
        return url;
    }
};
</script>

<template>
    <ol v-if="sources.length" aria-label="Sources" :class="cn('x-chat-sources flex flex-wrap gap-2', props.class)">
        <li v-for="(source, index) in sources" :key="source.url + index" class="flex min-w-0">
            <a
                :href="source.url"
                target="_blank"
                rel="noopener noreferrer"
                :class="cn('flex h-8 min-w-0 items-center gap-1.5 rounded-pill border border-border px-3 text-[0.8125rem] font-medium transition-colors hover:bg-muted', focusClass)"
            >
                <XIcon name="website" class="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
                <span class="truncate">{{ index + 1 }}. {{ source.title ?? hostOf(source.url) }}</span>
            </a>
        </li>
    </ol>
</template>
