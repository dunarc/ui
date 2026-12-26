<script setup lang="ts">
import { computed } from 'vue';
import { useScrub } from '@/components/x/playlist';
import XIcon from '@/components/x/lib/XIcon.vue';
import type { XVideoLabels } from './types';

/** The sound button, with a slider that opens beside it. Phones use their own buttons for the volume. */
const props = defineProps<{ volume: number; muted: boolean; labels: XVideoLabels; button: string }>();

const emit = defineEmits<{ toggle: []; change: [volume: number] }>();

const level = computed(() => (props.muted ? 0 : props.volume));

const { dragging, on } = useScrub({
    value: () => level.value,
    max: () => 1,
    step: () => 0.1,
    change: (value) => emit('change', value),
});
</script>

<template>
    <span class="group/volume flex items-center">
        <button type="button" :class="button" :aria-label="level ? labels.mute : labels.unmute" @click="emit('toggle')">
            <XIcon :name="level ? 'volume' : 'muted'" class="size-5.5" />
        </button>
        <span
            :class="[
                'flex items-center overflow-hidden transition-[width] duration-(--x-motion-duration) ease-motion group-focus-within/volume:w-20 group-hover/volume:w-20 pointer-coarse:hidden',
                dragging ? 'w-20' : 'w-0',
            ]"
        >
            <span
                role="slider"
                tabindex="0"
                :aria-label="labels.volume"
                aria-valuemin="0"
                aria-valuemax="100"
                :aria-valuenow="Math.round(level * 100)"
                :aria-valuetext="`${Math.round(level * 100)}%`"
                class="mx-2 flex h-6 w-16 cursor-pointer touch-none items-center rounded-sm outline-none focus-visible:outline-2 focus-visible:-outline-offset-1 focus-visible:outline-white"
                v-on="on"
            >
                <span class="relative h-1 w-full overflow-hidden rounded-pill bg-white/35">
                    <span class="absolute inset-0 origin-left bg-white" :style="{ transform: `scaleX(${level})` }" />
                </span>
            </span>
        </span>
    </span>
</template>
