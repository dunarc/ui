<script setup lang="ts">
import { computed } from 'vue';
import type { HTMLAttributes } from 'vue';
import { XButton } from '@/components/x/button';
import { xConfig } from '@/components/x/config';
import { cn } from '@/components/x/lib/utils';
import XIcon from '@/components/x/lib/XIcon.vue';
import { chatVersionsLabels } from './labels';
import type { XChatVersionsLabels } from './types';

const props = withDefaults(
    defineProps<{
        /** How many versions there are. With one, nothing shows. */
        total: number;
        /** Shows it for one version too. */
        always?: boolean;
        labels?: Partial<XChatVersionsLabels>;
        class?: HTMLAttributes['class'];
    }>(),
    { labels: undefined },
);

/** The version that shows, counted from 1. */
const version = defineModel<number>({ default: 1 });

const words = computed(() => ({ ...chatVersionsLabels, ...xConfig.components.chatVersions?.labels, ...props.labels }));
const progress = computed(() => words.value.progress.replace('{current}', String(version.value)).replace('{total}', String(props.total)));

const canMove = (by: number) => version.value + by >= 1 && version.value + by <= props.total;

function move(by: number): void {
    if (canMove(by)) {
        version.value += by;
    }
}
</script>

<!-- The arrows are only marked as disabled at the ends, because the disabled attribute would take the focus away. -->
<template>
    <div v-if="total > 1 || always" role="group" :aria-label="words.group" :class="cn('x-chat-versions flex shrink-0 items-center text-muted-foreground', props.class)">
        <XButton icon size="xs" severity="neutral" scheme="ghost" :aria-label="words.previous" :aria-disabled="!canMove(-1) || undefined" class="aria-disabled:cursor-default aria-disabled:opacity-35 aria-disabled:hover:bg-transparent" @click="move(-1)">
            <XIcon name="chevronLeft" class="size-4 rtl:rotate-180" />
        </XButton>
        <span aria-live="polite" class="text-[0.8125rem] whitespace-nowrap tabular-nums">{{ progress }}</span>
        <XButton icon size="xs" severity="neutral" scheme="ghost" :aria-label="words.next" :aria-disabled="!canMove(1) || undefined" class="aria-disabled:cursor-default aria-disabled:opacity-35 aria-disabled:hover:bg-transparent" @click="move(1)">
            <XIcon name="chevronRight" class="size-4 rtl:rotate-180" />
        </XButton>
    </div>
</template>
