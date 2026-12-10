<script setup lang="ts">
import type { Component } from 'vue';
import { inkClass, solidClass, tintClass, type XTone } from '@/components/x/lib/tone';
import { cn } from '@/components/x/lib/utils';
import type { XEmptyStateIconVariant, XEmptyStateSize } from './types';
import XIcon from '@/components/x/lib/XIcon.vue';

defineProps<{ icon: Component; variant: XEmptyStateIconVariant; tone: XTone; size: XEmptyStateSize }>();

const sizeClass = { sm: 'size-10 [&>svg]:size-4.5', md: 'size-12 [&>svg]:size-5', lg: 'size-14 [&>svg]:size-6' };
const boxed = 'rounded-lg border border-border bg-card';
</script>

<template>
    <span
        :class="
            cn(
                'relative flex shrink-0 items-center justify-center',
                sizeClass[size],
                { box: boxed, frame: [boxed, 'ring-3 ring-muted outline outline-offset-3 outline-border'], soft: ['rounded-pill border-0', tintClass[tone]], gradient: 'rounded-pill', solid: ['rounded-pill', solidClass[tone]], ring: 'rounded-pill' }[variant],
                variant !== 'soft' && variant !== 'solid' && (tone === 'neutral' ? 'text-foreground' : inkClass[tone]),
                variant === 'gradient' && 'bg-linear-to-b from-current/20 to-current/0',
                variant === 'ring' && 'before:absolute before:inset-[12%] before:rounded-pill before:border-2 before:border-current/30 after:absolute after:inset-0 after:rounded-pill after:border-2 after:border-current/10 [&>svg]:scale-90',
            )
        "
    >
        <XIcon tone :icon="icon" />
    </span>
</template>
