<script setup lang="ts">
import { useId } from 'vue';
import type { HTMLAttributes } from 'vue';
import { cn } from '@/components/x/lib/utils';

const props = defineProps<{
    title?: string;
    description?: string;
    class?: HTMLAttributes['class'];
}>();

defineSlots<{
    default?: () => unknown;
    /** Buttons beside the title, such as Change password. They move under it when there is no room. */
    actions?: () => unknown;
    /** In place of `description`, for words with links or formatting. */
    description?: () => unknown;
}>();

const headingId = useId();
</script>

<template>
    <div
        :role="title ? 'group' : undefined"
        :aria-labelledby="title ? headingId : undefined"
        :class="cn('x-settings-section flex flex-col gap-4 border-b border-border py-6 last:border-b-0', props.class)"
    >
        <div v-if="title || description || $slots.description || $slots.actions" class="flex flex-wrap items-center gap-x-4 gap-y-3">
            <div class="flex min-w-0 flex-[1_1_16rem] flex-col gap-1">
                <h4 v-if="title" :id="headingId" class="text-[0.9375rem] leading-6 font-semibold">{{ title }}</h4>
                <p v-if="description || $slots.description" class="text-sm text-muted-foreground">
                    <slot name="description">{{ description }}</slot>
                </p>
            </div>
            <div v-if="$slots.actions" class="flex flex-wrap items-center gap-2"><slot name="actions" /></div>
        </div>
        <slot />
    </div>
</template>
