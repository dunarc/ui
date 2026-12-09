<script setup lang="ts">
import { computed } from 'vue';
import { XHoverCard } from '@/components/x/hover-card';
import { focusClass } from '@/components/x/lib/control';
import { cn } from '@/components/x/lib/utils';
import type { XChatSource } from './types';

const props = defineProps<{ number: number; source: XChatSource }>();

const host = computed(() => {
    try {
        return new URL(props.source.url).hostname.replace(/^www\./, '');
    } catch {
        return props.source.url;
    }
});
</script>

<template>
    <XHoverCard side="top" align="center" class="flex w-64 flex-col gap-1 p-3.5">
        <template #trigger>
            <a
                :href="source.url"
                target="_blank"
                rel="noopener noreferrer"
                :aria-label="`Source ${number}: ${source.title ?? host}`"
                :class="cn('ms-0.5 inline-flex h-4.5 min-w-4.5 items-center justify-center rounded-pill bg-muted px-1.5 align-[0.15em] text-[0.6875rem] font-medium no-underline transition-colors hover:bg-border', focusClass)"
            >{{ number }}</a>
        </template>
        <span class="text-sm font-medium">{{ source.title ?? host }}</span>
        <span class="truncate text-xs text-muted-foreground">{{ host }}</span>
    </XHoverCard>
</template>
