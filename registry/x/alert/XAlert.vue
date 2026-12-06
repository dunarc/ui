<script setup lang="ts">
import { CircleAlert, CircleCheck, Info, TriangleAlert, X } from '@lucide/vue';
import type { Component, HTMLAttributes } from 'vue';
import { XButton } from '@/components/x/button';
import { inkClass, tintClass, type XTone } from '@/components/x/lib/tone';
import { cn } from '@/components/x/lib/utils';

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

const icons: Record<XTone, Component> = { neutral: Info, primary: Info, info: Info, success: CircleCheck, warning: TriangleAlert, danger: CircleAlert };
</script>

<template>
    <div v-if="open" :role="tone === 'danger' ? 'alert' : 'status'" :class="cn('x-alert flex items-start gap-3 rounded-lg border p-4 text-sm', tintClass[tone], 'text-foreground', props.class)">
        <component :is="icon ?? icons[tone]" :class="cn('mt-0.5 size-4 shrink-0', inkClass[tone])" :stroke-width="1.5" aria-hidden="true" />
        <div class="flex min-w-0 flex-1 flex-col gap-3 sm:flex-row sm:items-center">
            <div class="min-w-0 flex-1">
                <p v-if="title" class="font-semibold">{{ title }}</p>
                <div v-if="$slots.default" :class="cn(title && 'mt-0.5')"><slot /></div>
            </div>
            <div v-if="$slots.actions" class="flex shrink-0 flex-wrap gap-2"><slot name="actions" /></div>
        </div>
        <XButton v-if="dismissible" icon severity="neutral" scheme="ghost" class="-m-1.5 size-8" aria-label="Dismiss" @click="open = false"><X class="size-4" :stroke-width="1.5" /></XButton>
    </div>
</template>
