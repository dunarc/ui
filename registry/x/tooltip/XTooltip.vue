<script setup lang="ts">
import { TooltipContent, TooltipPortal, TooltipProvider, TooltipRoot, TooltipTrigger } from 'reka-ui';
import type { HTMLAttributes } from 'vue';
import { cn } from '@/components/x/lib/utils';

const props = withDefaults(
    defineProps<{
        text: string;
        side?: 'top' | 'right' | 'bottom' | 'left';
        /** Milliseconds before it opens. */
        delay?: number;
        /** Leaves only the slot. */
        disabled?: boolean;
        class?: HTMLAttributes['class'];
    }>(),
    { side: 'top', delay: 300 },
);

defineSlots<{
    /** One button or link. */
    default: () => unknown;
    /** Shown after the text, such as XKbd. */
    trailing?: () => unknown;
}>();
</script>

<template>
    <TooltipProvider :delay-duration="delay">
        <TooltipRoot :disabled="disabled">
            <TooltipTrigger as-child><slot /></TooltipTrigger>
            <TooltipPortal>
                <TooltipContent
                    :side="side"
                    :side-offset="6"
                    :collision-padding="8"
                    :class="cn('x-tooltip z-50 max-w-64 rounded-md bg-foreground px-2.5 py-1.5 text-xs text-balance text-background data-[state=closed]:animate-pop-out data-[state=delayed-open]:animate-pop-in motion-reduce:animate-none', props.class)"
                >
                    {{ text }}<span v-if="$slots.trailing" class="ml-2"><slot name="trailing" /></span>
                </TooltipContent>
            </TooltipPortal>
        </TooltipRoot>
    </TooltipProvider>
</template>
