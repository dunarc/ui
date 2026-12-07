<script setup lang="ts">
import { injectTooltipRootContext, TooltipArrow, TooltipContent, TooltipPortal } from 'reka-ui';
import { useTemplateRef, watch } from 'vue';
import type { HTMLAttributes } from 'vue';
import { cn } from '@/components/x/lib/utils';
import type { XTooltipSide } from './types';

const props = defineProps<{ text: string; side?: XTooltipSide; class?: HTMLAttributes['class'] }>();

const root = injectTooltipRootContext();
const label = useTemplateRef('label');

// Reka downloads the bubble on the first hover. If the pointer has left by then, nothing else would close it.
watch(
    root.trigger,
    (trigger, _, onCleanup) => {
        const leave = () => !label.value && root.onClose();

        trigger?.addEventListener('pointerleave', leave);
        onCleanup(() => trigger?.removeEventListener('pointerleave', leave));
    },
    { immediate: true },
);
</script>

<template>
    <TooltipPortal>
        <!-- Corners stay small, so the arrow always grows from a straight edge. Screen readers get the label. Without one Reka copies the text once, and misses later changes. -->
        <TooltipContent
            :aria-label="$slots.trailing ? undefined : text"
            :side="side ?? 'top'"
            :side-offset="-1"
            :collision-padding="8"
            :arrow-padding="8"
            :class="
                cn(
                    'x-tooltip z-50 flex w-fit max-w-64 origin-(--reka-tooltip-content-transform-origin) items-center gap-2 rounded-[min(var(--radius-md),0.5rem)] bg-foreground px-3 py-1.5 text-xs text-background select-none has-[.x-kbd]:pe-1.5 motion-reduce:animate-none',
                    'data-[side=bottom]:[--x-slide:0_-0.375rem] data-[side=left]:[--x-slide:0.375rem_0] data-[side=right]:[--x-slide:-0.375rem_0] data-[side=top]:[--x-slide:0_0.375rem]',
                    'data-[state=closed]:animate-tip-out data-[state=delayed-open]:animate-tip-in data-[state=instant-open]:animate-tip-in',
                    props.class,
                )
            "
        >
            <span ref="label" class="min-w-0 text-balance wrap-break-word">{{ text }}</span>
            <slot name="trailing" />
            <TooltipArrow :width="10" :height="5" class="-translate-y-px fill-foreground"><path d="M0 0H12L7.1 4.9Q6 6 4.9 4.9Z" /></TooltipArrow>
        </TooltipContent>
    </TooltipPortal>
</template>
