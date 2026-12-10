<script setup lang="ts">
import type { Component, HTMLAttributes } from 'vue';
import { XButton } from '@/components/x/button';
import { inkClass, tintClass, type XTone } from '@/components/x/lib/tone';
import { cn } from '@/components/x/lib/utils';
import XIcon from '@/components/x/lib/XIcon.vue';
import { xIcons } from '@/components/x/lib/icons';

const open = defineModel<boolean>('open', { default: true });

const props = withDefaults(
    defineProps<{
        title?: string;
        tone?: XTone;
        /** Replaces the tone's own icon. */
        icon?: Component;
        dismissible?: boolean;
        class?: HTMLAttributes['class'];
    }>(),
    { tone: 'info' },
);

defineSlots<{ default?: () => unknown; /** One or two small buttons. */ actions?: () => unknown }>();

const icons: Record<XTone, Component> = { neutral: xIcons.info, primary: xIcons.info, info: xIcons.info, success: xIcons.success, warning: xIcons.warning, danger: xIcons.error };
</script>

<template>
    <div v-if="open" :role="tone === 'danger' ? 'alert' : 'status'" :class="cn('x-alert flex items-start gap-3 rounded-lg border p-4 text-sm', tintClass[tone], 'text-foreground', props.class)">
        <XIcon tone :icon="icon ?? icons[tone]" :class="cn('mt-0.5 size-4 shrink-0', inkClass[tone])" aria-hidden="true" />
        <div class="flex min-w-0 flex-1 flex-col gap-3 sm:flex-row sm:items-center">
            <div class="min-w-0 flex-1">
                <p v-if="title" class="font-semibold">{{ title }}</p>
                <div v-if="$slots.default" :class="cn(title && 'mt-0.5')"><slot /></div>
            </div>
            <div v-if="$slots.actions" class="flex shrink-0 flex-wrap gap-2"><slot name="actions" /></div>
        </div>
        <XButton v-if="dismissible" icon severity="neutral" scheme="ghost" class="-m-1.5 size-8" aria-label="Dismiss" @click="open = false"><XIcon name="close" class="size-4" /></XButton>
    </div>
</template>
