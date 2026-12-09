<script setup lang="ts">
import { Camera, Trash2 } from '@lucide/vue';
import { XDropdownMenu, XDropdownMenuItem } from '@/components/x/dropdown-menu';
import { focusClass } from '@/components/x/lib/control';
import { cn } from '@/components/x/lib/utils';

defineProps<{ hasPhoto: boolean; disabled?: boolean }>();

defineEmits<{ change: []; remove: [] }>();

const buttonClass = cn(
    'absolute -end-3 -bottom-2 flex size-10 items-center justify-center rounded-full border-3 border-[color:var(--x-avatar-surface,var(--background))] bg-foreground text-background transition-opacity hover:opacity-90 disabled:pointer-events-none disabled:opacity-50',
    focusClass,
);
</script>

<!-- With a photo, the button asks whether to change or remove it. Without one, it goes straight to choosing a photo. -->
<template>
    <XDropdownMenu v-if="hasPhoto" align="end">
        <template #trigger>
            <button type="button" :class="buttonClass" :disabled="disabled" aria-label="Photo options"><Camera class="size-4" :stroke-width="1.5" aria-hidden="true" /></button>
        </template>
        <XDropdownMenuItem :icon="Camera" @select="$emit('change')">Change photo</XDropdownMenuItem>
        <XDropdownMenuItem :icon="Trash2" danger @select="$emit('remove')">Remove photo</XDropdownMenuItem>
    </XDropdownMenu>
    <button v-else type="button" data-pick :class="buttonClass" :disabled="disabled" aria-label="Add a photo" @click="$emit('change')"><Camera class="size-4" :stroke-width="1.5" aria-hidden="true" /></button>
</template>
