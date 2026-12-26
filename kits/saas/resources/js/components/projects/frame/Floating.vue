<script setup lang="ts">
import type { ProjectsIndexProps } from '@/types/projects';

/* The projects page in one card: the views and the buttons in a row, then the list. The frame of the app has its name. */
defineProps<{ views: ProjectsIndexProps['views'] }>();

defineSlots<{
    /** Import and New project. */
    actions(): unknown;
    /** Save view and Delete this view. */
    tools(): unknown;
    /** The views, as tabs in the look given. */
    default(props: { tabs: 'pill' | 'underline' }): unknown;
}>();
</script>

<template>
    <div
        class="relative flex flex-col gap-3 rounded-card border border-card-border bg-card p-3.5 md:p-4.5 [&_.x-table]:-mx-3.5 [&_.x-table]:rounded-none [&_.x-table]:border-x-0 [&_.x-table]:border-b-0 md:[&_.x-table]:-mx-4.5 min-[85rem]:[&_[role=tablist]]:max-w-[calc(100%-28rem)]"
    >
        <div
            class="flex flex-wrap items-center gap-2 min-[85rem]:absolute min-[85rem]:top-4.5 min-[85rem]:right-4.5 max-md:*:grow max-md:[&_kbd]:hidden [&_a]:rounded-full [&_button]:rounded-full"
        >
            <slot name="tools" />
            <slot name="actions" />
        </div>
        <slot tabs="pill" />
    </div>
</template>
