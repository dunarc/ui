<script setup lang="ts">
import type { HTMLAttributes } from 'vue';
import { focusClass } from '@/components/x/lib/control';
import { cn } from '@/components/x/lib/utils';
import { useTheme } from './useTheme';
import XIcon from '@/components/x/lib/XIcon.vue';
import { xIcons } from '@/components/x/lib/icons';

const props = defineProps<{
    /** Full width, with equal segments. */
    block?: boolean;
    class?: HTMLAttributes['class'];
}>();

const modes = [
    { value: 'light', label: 'Light mode', icon: xIcons.light },
    { value: 'dark', label: 'Dark mode', icon: xIcons.dark },
    { value: 'system', label: 'Match my device', icon: xIcons.system },
] as const;

const { preference, setPreference } = useTheme();
</script>

<template>
    <div role="group" aria-label="Theme" :class="cn('x-theme-toggle h-10 gap-1 rounded-lg border border-border bg-card p-1', block ? 'flex w-full' : 'inline-flex', props.class)">
        <button
            v-for="mode in modes"
            :key="mode.value"
            type="button"
            :aria-label="mode.label"
            :aria-pressed="preference === mode.value"
            :class="
                cn(
                    'inline-flex h-full items-center justify-center rounded-[calc(var(--radius)-0.25rem)] text-muted-foreground transition-colors hover:text-foreground aria-pressed:bg-foreground aria-pressed:text-background',
                    focusClass,
                    block ? 'flex-1' : 'w-8',
                )
            "
            @click="setPreference(mode.value)"
        >
            <XIcon :icon="mode.icon" class="size-4" />
        </button>
    </div>
</template>
