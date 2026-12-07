<script setup lang="ts">
import { HoverCardContent, HoverCardPortal, HoverCardRoot, HoverCardTrigger } from 'reka-ui';
import type { HTMLAttributes } from 'vue';
import { xConfig } from '@/components/x/config';
import { menuClass } from '@/components/x/lib/control';
import { cn } from '@/components/x/lib/utils';

const props = withDefaults(
    defineProps<{
        side?: 'top' | 'right' | 'bottom' | 'left';
        align?: 'start' | 'center' | 'end';
        /** Milliseconds before it opens. */
        delay?: number;
        class?: HTMLAttributes['class'];
    }>(),
    { side: 'bottom', align: 'start', delay: 300, ...xConfig.components.hoverCard },
);

defineSlots<{ /** A link or button. */ trigger: () => unknown; default: () => unknown }>();
</script>

<template>
    <HoverCardRoot :open-delay="delay" :close-delay="150">
        <HoverCardTrigger as-child><slot name="trigger" /></HoverCardTrigger>
        <HoverCardPortal>
            <HoverCardContent :side="side" :align="align" :side-offset="6" :collision-padding="8" :class="cn('x-hover-card', menuClass, 'w-72 max-w-[calc(100vw-1rem)] p-4 text-sm', props.class)"><slot /></HoverCardContent>
        </HoverCardPortal>
    </HoverCardRoot>
</template>
