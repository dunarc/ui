<script setup lang="ts">
import { CollapsibleContent, CollapsibleRoot, CollapsibleTrigger } from 'reka-ui';
import { computed, ref, watch } from 'vue';
import type { HTMLAttributes } from 'vue';
import { focusClass } from '@/components/x/lib/control';
import { cn } from '@/components/x/lib/utils';
import { XChatResponse } from '@/components/x/chat-response';
import { XShimmerText } from '@/components/x/shimmer-text';
import XIcon from '@/components/x/lib/XIcon.vue';

const props = defineProps<{
    text: string;
    /** Still thinking: the row is open and "Thinking" shimmers. It closes when the thinking ends. */
    streaming?: boolean;
    /** Seconds spent thinking. Measured while `streaming` is on, when not given. */
    duration?: number;
    class?: HTMLAttributes['class'];
}>();

const open = defineModel<boolean>('open', { default: false });

const measured = ref<number>();
let startedAt = 0;

watch(
    () => props.streaming,
    (streaming, before) => {
        if (streaming) {
            startedAt = Date.now();
            open.value = true;
        } else if (before) {
            measured.value = Math.max(1, Math.round((Date.now() - startedAt) / 1000));
            open.value = false;
        }
    },
    { immediate: true },
);

const seconds = computed(() => props.duration ?? measured.value);
const label = computed(() => {
    if (props.streaming) {
        return 'Thinking';
    }

    return seconds.value ? `Thought for ${seconds.value} ${seconds.value === 1 ? 'second' : 'seconds'}` : 'Thoughts';
});
</script>

<template>
    <CollapsibleRoot v-model:open="open" :class="cn('x-chat-reasoning flex flex-col', props.class)">
        <CollapsibleTrigger :class="cn('group -mx-1 flex min-h-8 items-center gap-2 self-start rounded-md px-1 text-sm text-muted-foreground transition-colors hover:text-foreground', focusClass)">
            <XIcon name="reasoning" class="size-4" aria-hidden="true" />
            <XShimmerText :active="streaming" :class="streaming && 'font-medium'">{{ label }}</XShimmerText>
            <XIcon name="chevronRight" class="size-3.5 transition-transform duration-(--x-motion-duration) ease-motion group-data-[state=open]:rotate-90 motion-reduce:transition-none" aria-hidden="true" />
        </CollapsibleTrigger>
        <CollapsibleContent class="overflow-hidden data-[state=closed]:animate-collapse data-[state=open]:animate-expand motion-reduce:animate-none">
            <XChatResponse :text="text" class="border-s border-border ms-2 mt-1.5 ps-4 text-sm leading-6 text-muted-foreground" />
        </CollapsibleContent>
    </CollapsibleRoot>
</template>
