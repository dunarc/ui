<script setup lang="ts">
import { Monitor, Moon, Sun } from '@lucide/vue';
import type { HTMLAttributes } from 'vue';
import { focusClass } from '@/components/x/lib/control';
import { cn } from '@/components/x/lib/utils';
import { useTheme } from './useTheme';

const props = defineProps<{
    /** Full width, with equal segments. */
    block?: boolean;
    class?: HTMLAttributes['class'];
}>();

const modes = [
    { value: 'light', label: 'Light mode', icon: Sun },
    { value: 'dark', label: 'Dark mode', icon: Moon },
    { value: 'system', label: 'Match my device', icon: Monitor },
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
            <component :is="mode.icon" class="size-4" :stroke-width="1.5" />
        </button>
    </div>
</template>
