<script setup lang="ts">
import type { HTMLAttributes } from 'vue';
import { xConfig } from '@/components/x/config';
import { solidClass, tintClass, type XTone } from '@/components/x/lib/tone';
import { cn } from '@/components/x/lib/utils';

const props = withDefaults(
    defineProps<{ tone?: XTone; variant?: 'soft' | 'solid' | 'outline'; class?: HTMLAttributes['class'] }>(),
    { tone: 'neutral', variant: 'soft', ...xConfig.components.badge },
);
</script>

<template>
    <span
        :class="
            cn(
                'x-badge inline-flex h-5 w-fit min-w-5 shrink-0 items-center justify-center gap-1 rounded-full border px-2 text-xs font-medium whitespace-nowrap tabular-nums [&>svg]:size-3',
                variant === 'solid' ? solidClass[tone] : tintClass[tone],
                variant === 'outline' && 'bg-transparent',
                props.class,
            )
        "
    >
        <slot />
    </span>
</template>
