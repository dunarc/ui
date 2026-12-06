<script setup lang="ts">
import { Image, Star, Trash2 } from '@lucide/vue';
import { XButton } from '@/components/x/button';
import type { XMediaItem } from './types';

defineProps<{ item: XMediaItem; disabled?: boolean }>();

const emit = defineEmits<{ primary: []; remove: [] }>();
</script>

<template>
    <figure class="group relative min-w-0 overflow-hidden rounded-lg bg-muted">
        <img v-if="item.url" :src="item.url" :alt="item.name" class="size-full object-cover" />
        <span v-else class="flex size-full items-center justify-center text-muted-foreground" role="img" :aria-label="item.name">
            <Image class="size-6" :stroke-width="1.5" />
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
                <Star :class="['size-3.5', item.isPrimary && 'fill-current']" :stroke-width="1.5" />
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
                <Trash2 class="size-3.5" :stroke-width="1.5" />
            </XButton>
        </div>
    </figure>
</template>
