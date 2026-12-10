<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue';
import type { HTMLAttributes } from 'vue';
import { XButton } from '@/components/x/button';
import { copyToClipboard } from '@/components/x/code-block/clipboard';
import { cn } from '@/components/x/lib/utils';
import XIcon from '@/components/x/lib/XIcon.vue';
import { xIcons } from '@/components/x/lib/icons';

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
            <XIcon :icon="copied ? xIcons.check : xIcons.copy" class="size-4" />
        </XButton>
        <XButton v-if="retry" icon size="sm" severity="neutral" scheme="ghost" aria-label="Try again" @click="$emit('retry')">
            <XIcon name="refresh" class="size-4" />
        </XButton>
        <template v-if="rate">
            <XButton icon size="sm" severity="neutral" scheme="ghost" aria-label="Good answer" :aria-pressed="feedback === 'good'" :class="feedback === 'good' && 'text-foreground'" @click="toggle('good')">
                <XIcon name="good" class="size-4" :fill="feedback === 'good' ? 'currentColor' : 'none'" />
            </XButton>
            <XButton icon size="sm" severity="neutral" scheme="ghost" aria-label="Bad answer" :aria-pressed="feedback === 'bad'" :class="feedback === 'bad' && 'text-foreground'" @click="toggle('bad')">
                <XIcon name="bad" class="size-4" :fill="feedback === 'bad' ? 'currentColor' : 'none'" />
            </XButton>
        </template>
        <slot />
    </div>
</template>
