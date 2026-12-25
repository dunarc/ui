<script setup lang="ts">
/* One row of a bordered list in a settings section: an icon tile, a name with a line under it, and buttons. */
defineSlots<{
    /** The icon in the tile. */
    icon?: () => unknown;
    /** Beside the name, such as a "This device" pill. */
    badge?: () => unknown;
    default?: () => unknown;
    meta?: () => unknown;
    actions?: () => unknown;
}>();

withDefaults(defineProps<{ tileClass?: string }>(), {
    tileClass: 'bg-muted text-muted-foreground',
});
</script>

<template>
    <div
        class="flex flex-wrap items-center gap-x-3.5 gap-y-2 border-t border-border px-4 py-3.5 first:border-t-0"
    >
        <span
            :class="[
                'grid size-9.5 shrink-0 place-items-center rounded-[0.625rem] [&_svg]:size-4.5',
                tileClass,
            ]"
            aria-hidden="true"
        >
            <slot name="icon" />
        </span>
        <span class="flex min-w-40 flex-1 flex-col gap-0.5">
            <span class="flex items-center gap-2 text-sm font-medium">
                <slot />
                <slot name="badge" />
            </span>
            <span
                v-if="$slots.meta"
                class="text-[0.78125rem] text-muted-foreground"
            >
                <slot name="meta" />
            </span>
        </span>
        <span v-if="$slots.actions" class="flex items-center gap-1.5">
            <slot name="actions" />
        </span>
    </div>
</template>
