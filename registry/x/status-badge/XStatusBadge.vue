<script setup lang="ts">
import type { HTMLAttributes } from 'vue';
import { xConfig } from '@/components/x/config';
import { fillClass, solidClass, tintClass } from '@/components/x/lib/tone';
import { cn } from '@/components/x/lib/utils';
import type { XStatus } from './types';
import XIcon from '@/components/x/lib/XIcon.vue';
import { xIcons } from '@/components/x/lib/icons';

const props = withDefaults(
    defineProps<{
        status: XStatus;
        scheme?: 'light' | 'solid' | 'outline' | 'dot' | 'pulse';
        size?: 'sm' | 'md';
        /** The icon means the status never depends on colour alone. */
        hideIcon?: boolean;
        class?: HTMLAttributes['class'];
    }>(),
    { scheme: 'light', size: 'md', ...xConfig.components.statusBadge },
);

const icons = { success: xIcons.success, warning: xIcons.warning, danger: xIcons.blocked, info: xIcons.info, neutral: xIcons.pending };
</script>

<template>
    <span
        v-if="scheme === 'dot' || scheme === 'pulse'"
        :class="cn('x-status-badge inline-flex w-fit items-center gap-2 font-medium whitespace-nowrap', size === 'sm' ? 'text-xs' : 'text-sm', props.class)"
    >
        <span class="relative flex size-2 shrink-0" aria-hidden="true">
            <span v-if="scheme === 'pulse'" :class="cn('absolute inset-0 animate-ping rounded-full opacity-60 motion-reduce:hidden', fillClass[status.colour])" />
            <span :class="cn('relative size-2 rounded-full', fillClass[status.colour])" />
        </span>
        {{ status.label }}
    </span>
    <span
        v-else
        :class="
            cn(
                'x-status-badge inline-flex w-fit shrink-0 items-center gap-1.5 border font-medium whitespace-nowrap',
                size === 'sm' ? 'h-6 px-2 text-xs' : 'h-7 px-2.5 text-sm',
                scheme === 'solid' ? solidClass[status.colour] : tintClass[status.colour],
                scheme === 'outline' ? 'rounded-md bg-transparent' : 'rounded-full',
                props.class,
            )
        "
    >
        <XIcon tone :icon="icons[status.colour]" v-if="!hideIcon" :class="size === 'sm' ? 'size-3.5' : 'size-4'" aria-hidden="true" />
        {{ status.label }}
    </span>
</template>
