<script setup lang="ts">
import { focusClass } from '@/components/x/lib/control';
import XIcon from '@/components/x/lib/XIcon.vue';
import type { XAudioLabels } from './types';

/** Play and pause. It turns while the sound is on its way. Its size comes from the class it is given. */
defineProps<{ playing: boolean; waiting: boolean; labels: XAudioLabels; /** On a coloured voice note. */ inverted?: boolean }>();
</script>

<template>
    <button
        type="button"
        :aria-label="playing ? labels.pause : labels.play"
        :aria-busy="waiting || undefined"
        :class="['x-press flex shrink-0 items-center justify-center rounded-full', focusClass, inverted ? 'bg-primary-foreground text-primary' : 'bg-primary text-primary-foreground']"
    >
        <XIcon :name="waiting ? 'loading' : playing ? 'pause' : 'play'" :class="['size-[42%]', waiting && 'animate-spin']" />
    </button>
</template>
