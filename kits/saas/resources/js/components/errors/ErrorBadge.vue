<script setup lang="ts">
/* The small pill above an error's title, such as "404 · /projects/brand-refesh". */
withDefaults(defineProps<{ tone?: 'primary' | 'warning' | 'destructive' }>(), {
    tone: 'primary',
});
</script>

<template>
    <span
        class="inline-flex h-6.5 items-center gap-2 rounded-pill border border-border bg-card px-2.5 font-mono text-xs text-muted-foreground"
    >
        <span
            aria-hidden="true"
            :class="[
                'size-1.5 rounded-full',
                tone === 'primary' && 'bg-primary',
                tone === 'warning' && 'bg-warning',
                tone === 'destructive' &&
                    'bg-destructive ring-3 ring-destructive/25',
            ]"
        />
        <slot />
    </span>
</template>
