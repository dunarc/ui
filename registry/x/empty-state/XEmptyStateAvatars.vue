<script setup lang="ts">
import { computed } from 'vue';
import { XAvatar } from '@/components/x/avatar';
import type { XEmptyStateAvatar, XEmptyStateAvatarLayout, XEmptyStateSize } from './types';

const props = defineProps<{ avatars: XEmptyStateAvatar[]; layout: XEmptyStateAvatarLayout; size: XEmptyStateSize }>();

const rings = [56, 92, 128, 164, 200];
/** Where each avatar sits: across and down from the icon, and how clear it is. None of them covers the text. */
const places = [[-44, -81, 1], [78, -49, 1], [-92, 8, 0.9], [-118, -50, 0.7], [128, 4, 0.7], [44, -120, 0.7], [-163, 14, 0.45], [150, -66, 0.45], [-84, -116, 0.45]];

const avatarClass = { sm: 'size-9', md: 'size-10', lg: 'size-11' };
const fades = ['', 'scale-92 opacity-65', 'scale-84 opacity-30'];

/** The first three go left and the next three go right, with the clearest beside the icon. */
const sides = computed(() => [props.avatars.slice(0, 3).map((avatar, index) => ({ ...avatar, fade: fades[index] })).reverse(), props.avatars.slice(3, 6).map((avatar, index) => ({ ...avatar, fade: fades[index] }))]);

/** Two rows that move in opposite directions, each long enough to repeat without a gap. */
const rows = computed(() => {
    const half = Math.ceil(props.avatars.length / 2);

    return [props.avatars.slice(0, half), props.avatars.slice(half)].filter((row) => row.length > 0).map((row) => Array.from({ length: Math.ceil(10 / row.length) }, () => row).flat());
});
</script>

<template>
    <div v-if="layout === 'rings'" class="pointer-events-none absolute top-1/2 left-1/2">
        <svg viewBox="-201 -201 402 402" class="absolute size-[402px] max-w-none -translate-1/2 mask-circle mask-radial-closest-side mask-radial-from-20% mask-b-from-50% mask-b-to-80% mask-radial-to-90% fill-none stroke-border"><circle v-for="radius in rings" :key="radius" :r="radius" /></svg>
        <XAvatar v-for="([x, y, opacity], index) in places.slice(0, avatars.length)" :key="index" decorative colorful size="sm" v-bind="avatars[index]!" :class="['absolute -translate-1/2', Math.abs(x!) > 140 && 'max-sm:hidden']" :style="{ left: `${x}px`, top: `${y}px`, opacity }" />
    </div>
    <div v-else-if="layout === 'row'" class="flex max-w-full items-center justify-center gap-4 overflow-hidden p-1 max-sm:mask-x-from-80%">
        <template v-for="(side, index) in sides" :key="index">
            <slot v-if="index === 1" />
            <span class="flex gap-3"><XAvatar v-for="{ fade, ...avatar } in side" :key="avatar.name" decorative colorful v-bind="avatar" :class="['rounded-lg', avatarClass[size], fade]" /></span>
        </template>
    </div>
    <div v-else class="flex w-112 max-w-full flex-col gap-3 overflow-hidden mask-x-from-60%">
        <!-- Twice the same list, so it starts again where it began. -->
        <span v-for="(row, index) in rows" :key="index" :class="['x-empty-state__row flex w-max', index === 1 && 'x-empty-state__row--back']">
            <XAvatar v-for="(avatar, place) in [...row, ...row]" :key="place" decorative colorful v-bind="avatar" :class="['me-3 rounded-lg', avatarClass[size]]" />
        </span>
    </div>
</template>

<style scoped>
.x-empty-state__row {
    animation: x-empty-state-row 40s linear infinite;
}

.x-empty-state__row--back {
    animation-direction: reverse;
}

@keyframes x-empty-state-row {
    to {
        translate: -50%;
    }
}

@media (prefers-reduced-motion: reduce) {
    .x-empty-state__row {
        animation: none;
    }
}
</style>
