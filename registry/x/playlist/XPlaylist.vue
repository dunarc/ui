<script setup lang="ts">
import { computed } from 'vue';
import type { HTMLAttributes } from 'vue';
import { xConfig } from '@/components/x/config';
import { focusClass } from '@/components/x/lib/control';
import { cn } from '@/components/x/lib/utils';
import XIcon from '@/components/x/lib/XIcon.vue';
import { formatTime } from './player';
import type { XPlaylistItem, XPlaylistLabels } from './types';

const props = withDefaults(
    defineProps<{
        items: XPlaylistItem[];
        /** Rows, or `chips` that wrap, for a few short names. */
        variant?: 'list' | 'chips';
        labels?: Partial<XPlaylistLabels>;
        class?: HTMLAttributes['class'];
    }>(),
    { variant: 'list', ...xConfig.components.playlist, labels: undefined },
);

const emit = defineEmits<{
    /** An item was pressed, also when it is the one already open. */
    pick: [index: number];
    /** A locked item was pressed. */
    locked: [index: number];
}>();

/** The item that is open, from 0. -1 is none. */
const current = defineModel<number>({ default: -1 });
const playing = defineModel<boolean>('playing', { default: false });

const text = computed<XPlaylistLabels>(() => ({
    list: 'Playlist',
    done: 'done',
    locked: 'locked',
    ...xConfig.components.playlist?.labels,
    ...props.labels,
}));

const timeOf = (item: XPlaylistItem) => (typeof item.time === 'number' ? formatTime(item.time) : item.time);

function pick(index: number): void {
    if (props.items[index]?.locked) {
        emit('locked', index);

        return;
    }

    current.value = index;
    playing.value = true;
    emit('pick', index);
}
</script>

<template>
    <ol :aria-label="text.list" :class="cn('x-playlist flex w-full min-w-0', variant === 'chips' ? 'flex-wrap gap-2' : 'flex-col gap-0.5', props.class)">
        <li v-for="(item, index) in items" :key="index" class="min-w-0">
            <button
                type="button"
                :aria-current="index === current ? 'true' : undefined"
                :class="[
                    'flex min-w-0 items-center text-start transition-colors',
                    focusClass,
                    index === current ? 'bg-muted' : 'hover:bg-muted',
                    variant === 'chips' ? 'h-9 gap-2 rounded-pill border border-border px-3.5 text-sm font-medium' : 'min-h-11 w-full gap-3.5 rounded-lg px-3 py-2.5',
                    item.locked && 'text-muted-foreground',
                ]"
                @click="pick(index)"
            >
                <template v-if="variant === 'list'">
                    <img v-if="item.image" :src="item.image" alt="" loading="lazy" class="h-11 w-19 shrink-0 rounded-md object-cover" />
                    <span v-else-if="index === current || item.done || item.locked || item.number !== false" class="flex w-5.5 shrink-0 justify-center text-sm" aria-hidden="true">
                        <span v-if="index === current" :class="['x-playlist-bars flex h-3.5 items-end gap-0.5 *:h-full *:w-[3px] *:rounded-pill *:bg-current', playing && 'is-playing']"><i /><i /><i /></span>
                        <XIcon v-else-if="item.locked" name="locked" class="size-4.5" />
                        <XIcon v-else-if="item.done" name="success" class="size-5" />
                        <span v-else class="text-muted-foreground tabular-nums">{{ item.number ?? index + 1 }}</span>
                    </span>
                </template>
                <span class="flex min-w-0 flex-1 flex-col">
                    <span :class="['truncate', variant === 'list' && 'font-medium']">{{ item.title }}</span>
                    <span v-if="item.description && variant === 'list'" class="truncate text-sm text-muted-foreground">{{ item.description }}</span>
                    <span v-if="item.done || item.locked" class="sr-only">({{ item.locked ? text.locked : text.done }})</span>
                </span>
                <span v-if="item.time !== undefined" class="shrink-0 text-sm font-normal text-muted-foreground tabular-nums">{{ timeOf(item) }}</span>
            </button>
        </li>
    </ol>
</template>

<style>
.x-playlist-bars i {
    transform: scaleY(0.4);
    transform-origin: bottom;
}

.x-playlist-bars.is-playing i {
    animation: x-playlist-bar 0.9s ease-in-out infinite;
}

.x-playlist-bars.is-playing i:nth-child(2) {
    animation-delay: -0.3s;
}

.x-playlist-bars.is-playing i:nth-child(3) {
    animation-delay: -0.6s;
}

[data-motion='none'] .x-playlist-bars i {
    animation: none !important;
}

@media (prefers-reduced-motion: reduce) {
    .x-playlist-bars i {
        animation: none !important;
    }
}

@keyframes x-playlist-bar {
    0%,
    100% {
        transform: scaleY(0.3);
    }

    50% {
        transform: scaleY(1);
    }
}
</style>
