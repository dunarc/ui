<script setup lang="ts">
import { useId } from 'vue';
import type { Component, HTMLAttributes } from 'vue';
import { XButton } from '@/components/x/button';
import { cn } from '@/components/x/lib/utils';
import XIcon from '@/components/x/lib/XIcon.vue';
import { xIcons } from '@/components/x/lib/icons';

const props = withDefaults(
    defineProps<{
        title: string;
        description?: string;
        icon?: Component;
        confirmLabel?: string;
        cancelLabel?: string;
        /** Danger colours, for something that cannot be undone. */
        danger?: boolean;
        /** Waits on the answer, such as while it is sent. */
        loading?: boolean;
        class?: HTMLAttributes['class'];
    }>(),
    { confirmLabel: 'Allow', cancelLabel: 'Not now' },
);

defineEmits<{ confirm: []; cancel: [] }>();

defineSlots<{ /** More buttons, between the two. */ default?: () => unknown }>();

const titleId = useId();
const descriptionId = useId();
</script>

<template>
    <div role="group" :aria-labelledby="titleId" :aria-describedby="description ? descriptionId : undefined" :class="cn('x-chat-confirmation flex flex-col gap-4 rounded-card border border-border p-5', props.class)">
        <div class="flex items-start gap-3">
            <XIcon tone :icon="icon ?? xIcons.approval" class="mt-px size-5 shrink-0" aria-hidden="true" />
            <div class="flex min-w-0 flex-col gap-0.5">
                <p :id="titleId" class="font-semibold">{{ title }}</p>
                <p v-if="description" :id="descriptionId" class="text-sm text-muted-foreground">{{ description }}</p>
            </div>
        </div>
        <div class="flex flex-wrap gap-2">
            <XButton size="sm" :severity="danger ? 'danger' : 'primary'" :loading="loading" @click="$emit('confirm')">{{ confirmLabel }}</XButton>
            <slot />
            <XButton size="sm" severity="secondary" scheme="ghost" :disabled="loading" @click="$emit('cancel')">{{ cancelLabel }}</XButton>
        </div>
    </div>
</template>
