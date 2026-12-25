<script setup lang="ts">
import { XButton } from '@/components/x/button';

/* Under a feed: more lines on request, and how many show. */
defineProps<{
    shown: number;
    total: number;
    busy?: boolean;
}>();

defineEmits<{ more: [] }>();
</script>

<template>
    <div v-if="total > 0" class="flex flex-wrap items-center gap-3">
        <XButton
            v-if="shown < total"
            severity="neutral"
            scheme="outline"
            :loading="busy"
            @click="$emit('more')"
        >
            Show older activity
        </XButton>
        <span class="text-[0.8125rem] text-muted-foreground" aria-live="polite">
            Showing {{ Math.min(shown, total) }} of {{ total }}
        </span>
    </div>
</template>
