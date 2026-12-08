<script setup lang="ts">
import type { HTMLAttributes } from 'vue';
import { xConfig } from '@/components/x/config';
import { cn } from '@/components/x/lib/utils';

const props = withDefaults(
    defineProps<{
        orientation?: 'horizontal' | 'vertical';
        variant?: 'solid' | 'dashed' | 'dotted';
        /** Text in the line, such as "or". */
        label?: string;
        /** Where the text sits. In a vertical line, start is the top. */
        align?: 'start' | 'center' | 'end';
        class?: HTMLAttributes['class'];
    }>(),
    { orientation: 'horizontal', variant: 'solid', align: 'center', ...xConfig.components.separator },
);

defineSlots<{ /** In the line, in place of `label`: an icon, a badge or a button. */ default?: () => unknown }>();

const variantClass = { solid: 'border-solid', dashed: 'border-dashed', dotted: 'border-dotted' };
const lineClass = {
    horizontal: 'w-full before:border-t after:border-t',
    vertical: 'flex-col self-stretch before:border-s after:border-s',
};
</script>

<!-- The lines take the colour and style of the outer element, so one class changes both. -->
<template>
    <div
        :class="
            cn(
                'x-separator flex shrink-0 items-center border-border text-xs text-muted-foreground before:flex-1 before:border-inherit before:[border-style:inherit] after:flex-1 after:border-inherit after:[border-style:inherit]',
                lineClass[orientation],
                variantClass[variant],
                label || $slots.default ? ['gap-3', { start: 'before:hidden', center: '', end: 'after:hidden' }[align]] : 'after:hidden',
                props.class,
            )
        "
    >
        <slot>{{ label }}</slot>
    </div>
</template>
