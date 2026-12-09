<script setup lang="ts">
import { RefreshCw, Sparkles } from '@lucide/vue';
import { computed, onBeforeUnmount, onMounted, ref, useId } from 'vue';
import type { HTMLAttributes } from 'vue';
import { XButton } from '@/components/x/button';
import { cn } from '@/components/x/lib/utils';
import { XSkeleton } from '@/components/x/skeleton';

const props = withDefaults(
    defineProps<{
        title?: string;
        /** The summary. It can still be arriving. */
        text?: string;
        /** When it was written, shown as "Updated 5 minutes ago". */
        updatedAt?: Date | string | number;
        /** Shows placeholder lines until the first words arrive. */
        loading?: boolean;
        /** Shown in place of the text. */
        error?: string;
        /** Shows a button that asks for a new summary. */
        refreshable?: boolean;
        class?: HTMLAttributes['class'];
    }>(),
    { title: 'Summary', text: '' },
);

defineEmits<{ refresh: [] }>();

defineSlots<{ /** Buttons under the summary. */ actions?: () => unknown }>();

const titleId = useId();
const now = ref(Date.now());
let timer: ReturnType<typeof setInterval> | undefined;

onMounted(() => (timer = setInterval(() => (now.value = Date.now()), 30_000)));
onBeforeUnmount(() => clearInterval(timer));

const date = computed(() => (props.updatedAt === undefined ? undefined : new Date(props.updatedAt)));
const updated = computed(() => {
    if (!date.value) {
        return '';
    }

    const minutes = Math.round((now.value - date.value.getTime()) / 60_000);

    if (minutes < 1) {
        return 'Updated just now';
    }

    const [value, unit] = minutes < 60 ? [minutes, 'minute'] : minutes < 1440 ? [Math.round(minutes / 60), 'hour'] : [Math.round(minutes / 1440), 'day'];

    return `Updated ${new Intl.RelativeTimeFormat(undefined, { numeric: 'auto' }).format(-value, unit as Intl.RelativeTimeFormatUnit)}`;
});
</script>

<template>
    <article :aria-labelledby="titleId" :aria-busy="loading || undefined" :class="cn('x-ai-summary flex flex-col gap-3 rounded-card border border-border bg-card p-5 sm:p-6', props.class)">
        <div class="flex items-center gap-2">
            <Sparkles class="size-4.5 shrink-0" :stroke-width="1.5" aria-hidden="true" />
            <h3 :id="titleId" class="min-w-0 flex-1 truncate font-semibold">{{ title }}</h3>
            <time v-if="date && !loading" :datetime="date.toISOString()" class="shrink-0 text-xs text-muted-foreground">{{ updated }}</time>
            <XButton v-if="refreshable" icon size="xs" severity="neutral" scheme="ghost" aria-label="Write a new summary" :disabled="loading" class="-me-1.5" @click="$emit('refresh')">
                <RefreshCw class="size-3.5" :stroke-width="1.5" />
            </XButton>
        </div>
        <p v-if="error" class="text-[0.9375rem] text-destructive-ink">{{ error }}</p>
        <div v-else-if="loading && !text" class="flex flex-col gap-2.5 py-1">
            <XSkeleton />
            <XSkeleton class="w-4/5" />
            <span class="sr-only">Writing the summary</span>
        </div>
        <p v-else class="text-[0.9375rem] leading-6 text-pretty whitespace-pre-line">{{ text }}</p>
        <div v-if="$slots.actions" class="flex flex-wrap gap-2 pt-1"><slot name="actions" /></div>
    </article>
</template>
