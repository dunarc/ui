<script setup lang="ts">
import { focusClass } from '@/components/x/lib/control';
import { swatches } from './data';

const color = defineModel<string>({ required: true });

/** More colours than the default ones, such as green on the landing page. */
const props = defineProps<{ extra?: { label: string; value: string }[] }>();

const choices = [...swatches, ...(props.extra ?? [])];
</script>

<template>
    <div role="group" aria-label="Colour" class="flex items-center gap-1">
        <button
            v-for="swatch in choices"
            :key="swatch.label"
            type="button"
            :aria-label="swatch.label"
            :aria-pressed="color === swatch.value"
            :class="['flex size-8 items-center justify-center rounded-full border-2 border-transparent transition-colors aria-pressed:border-foreground', focusClass]"
            @click="color = swatch.value"
        >
            <span class="size-5 rounded-full border border-foreground/15" :style="{ background: swatch.value || 'var(--color-foreground)' }" />
        </button>
    </div>
</template>
