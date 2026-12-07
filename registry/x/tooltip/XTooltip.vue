<script setup lang="ts">
import { TooltipProvider, TooltipRoot, TooltipTrigger } from 'reka-ui';
import type { HTMLAttributes } from 'vue';
import { xConfig } from '@/components/x/config';
import type { XTooltipSide } from './types';
import XTooltipBubble from './XTooltipBubble.vue';

const props = withDefaults(
    defineProps<{
        text: string;
        side?: XTooltipSide;
        /** Milliseconds before it opens on hover. */
        delay?: number;
        /** Leaves only the slot. */
        disabled?: boolean;
        class?: HTMLAttributes['class'];
    }>(),
    { side: 'top', delay: 0, ...xConfig.components.tooltip },
);

defineSlots<{
    /** One button or link. */
    default: () => unknown;
    /** Shown after the text, such as XKbd. */
    trailing?: () => unknown;
}>();
</script>

<template>
    <TooltipProvider :delay-duration="delay" ignore-non-keyboard-focus>
        <TooltipRoot :disabled="disabled">
            <TooltipTrigger as-child><slot /></TooltipTrigger>
            <XTooltipBubble :text="text" :side="side" :class="props.class">
                <template v-if="$slots.trailing" #trailing><slot name="trailing" /></template>
            </XTooltipBubble>
        </TooltipRoot>
    </TooltipProvider>
</template>
