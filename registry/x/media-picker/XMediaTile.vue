<script setup lang="ts">
import { XButton } from '@/components/x/button';
import { XImageZoom } from '@/components/x/image-zoom';
import type { XMediaItem } from './types';
import XIcon from '@/components/x/lib/XIcon.vue';

/** `zoom` is how far the picture zooms on hover, or off. */
defineProps<{ item: XMediaItem; disabled?: boolean; zoom?: number | false }>();

const emit = defineEmits<{ primary: []; remove: [] }>();
</script>

<template>
    <figure class="group relative min-w-0 overflow-hidden rounded-lg bg-muted">
        <XImageZoom v-if="item.url" :src="item.url" :alt="item.name" area="figure" :zoom="zoom || 1" :disabled="!zoom" cursor="default" class="size-full" />
        <span v-else class="flex size-full items-center justify-center text-muted-foreground" role="img" :aria-label="item.name">
            <XIcon tone name="image" class="size-6" />
        </span>
        <!-- Hidden until hover or focus, except on touch screens. -->
        <div class="absolute inset-x-2 top-2 flex justify-between transition-opacity pointer-fine:opacity-0 pointer-fine:group-focus-within:opacity-100 pointer-fine:group-hover:opacity-100">
            <XButton
                icon
                severity="neutral"
                scheme="outline"
                class="size-8 bg-card hover:bg-muted"
                :disabled="disabled"
                :aria-pressed="item.isPrimary === true"
                :aria-label="`Use ${item.name} as the main image`"
                title="Main image"
                @click="item.isPrimary || emit('primary')"
            >
                <XIcon name="primary" :class="['size-3.5', item.isPrimary && 'fill-current']" />
            </XButton>
            <XButton
                icon
                severity="danger"
                scheme="outline"
                class="size-8 bg-card hover:bg-muted"
                :disabled="disabled"
                :aria-label="`Remove ${item.name}`"
                title="Remove"
                @click="emit('remove')"
            >
                <XIcon name="delete" class="size-3.5" />
            </XButton>
        </div>
    </figure>
</template>
