<script setup lang="ts">
import type { HTMLAttributes } from 'vue';
import { focusClass } from '@/components/x/lib/control';
import { tintClass, type XTone } from '@/components/x/lib/tone';
import { cn } from '@/components/x/lib/utils';
import XIcon from '@/components/x/lib/XIcon.vue';

const props = withDefaults(
    defineProps<{
        label: string;
        tone?: XTone;
        outline?: boolean;
        removable?: boolean;
        disabled?: boolean;
        /** Small picture before the label. */
        image?: string;
        class?: HTMLAttributes['class'];
    }>(),
    { tone: 'neutral' },
);

defineEmits<{ remove: [] }>();

defineSlots<{ icon?: () => unknown; default?: () => unknown }>();
</script>

<template>
    <span
        :class="
            cn(
                'x-chip inline-flex h-8 max-w-full items-center gap-1.5 rounded-full border px-3 text-sm [&>svg]:size-4 [&>svg]:shrink-0',
                tintClass[tone],
                tone === 'neutral' && 'border-transparent text-foreground',
                outline && 'border-border bg-transparent',
                image && 'pl-1',
                removable && 'pr-1',
                disabled && 'opacity-50',
                props.class,
            )
        "
    >
        <img v-if="image" :src="image" alt="" class="size-6 shrink-0 rounded-full object-cover" />
        <slot name="icon" />
        <span class="truncate"><slot>{{ label }}</slot></span>
        <button
            v-if="removable"
            type="button"
            :disabled="disabled"
            :aria-label="`Remove ${label}`"
            :class="cn('x-press inline-flex size-6 shrink-0 items-center justify-center rounded-full hover:bg-foreground/10', focusClass, 'focus-visible:-outline-offset-2')"
            @click="$emit('remove')"
        >
            <XIcon name="close" class="size-3.5" />
        </button>
    </span>
</template>
