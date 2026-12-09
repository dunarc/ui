<script setup lang="ts">
import { Check, Copy, RefreshCw, ThumbsDown, ThumbsUp } from '@lucide/vue';
import { onBeforeUnmount, ref } from 'vue';
import type { HTMLAttributes } from 'vue';
import { XButton } from '@/components/x/button';
import { copyToClipboard } from '@/components/x/code-block/clipboard';
import { cn } from '@/components/x/lib/utils';

const props = withDefaults(
    defineProps<{
        /** Copied by the copy button. Leave it out to hide the button. */
        text?: string;
        /** Shows "Try again". */
        retry?: boolean;
        /** Shows the thumbs. Their choice is the v-model:feedback. */
        rate?: boolean;
        class?: HTMLAttributes['class'];
    }>(),
    { retry: true, rate: true },
);

const feedback = defineModel<'good' | 'bad' | null>('feedback', { default: null });

defineEmits<{ retry: [] }>();

defineSlots<{ default?: () => unknown }>();

const copied = ref(false);
let timer: ReturnType<typeof setTimeout> | undefined;

async function copy(event: MouseEvent): Promise<void> {
    if (await copyToClipboard(props.text ?? '', event.currentTarget as HTMLElement)) {
        copied.value = true;
        clearTimeout(timer);
        timer = setTimeout(() => (copied.value = false), 1600);
    }
}

const toggle = (value: 'good' | 'bad') => (feedback.value = feedback.value === value ? null : value);

onBeforeUnmount(() => clearTimeout(timer));
</script>

<template>
    <div role="group" aria-label="Answer actions" :class="cn('x-chat-actions -ms-2 flex items-center text-muted-foreground', props.class)">
        <XButton v-if="text !== undefined" icon size="sm" severity="neutral" scheme="ghost" :aria-label="copied ? 'Copied' : 'Copy'" @click="copy">
            <component :is="copied ? Check : Copy" class="size-4" :stroke-width="1.5" />
        </XButton>
        <XButton v-if="retry" icon size="sm" severity="neutral" scheme="ghost" aria-label="Try again" @click="$emit('retry')">
            <RefreshCw class="size-4" :stroke-width="1.5" />
        </XButton>
        <template v-if="rate">
            <XButton icon size="sm" severity="neutral" scheme="ghost" aria-label="Good answer" :aria-pressed="feedback === 'good'" :class="feedback === 'good' && 'text-foreground'" @click="toggle('good')">
                <ThumbsUp class="size-4" :stroke-width="1.5" :fill="feedback === 'good' ? 'currentColor' : 'none'" />
            </XButton>
            <XButton icon size="sm" severity="neutral" scheme="ghost" aria-label="Bad answer" :aria-pressed="feedback === 'bad'" :class="feedback === 'bad' && 'text-foreground'" @click="toggle('bad')">
                <ThumbsDown class="size-4" :stroke-width="1.5" :fill="feedback === 'bad' ? 'currentColor' : 'none'" />
            </XButton>
        </template>
        <slot />
    </div>
</template>
