<script setup lang="ts">
import { router, usePage } from '@inertiajs/vue3';
import { watch } from 'vue';
import {
    fromLaravel,
    useXNotifications,
    XNotificationBell,
} from '@/components/x/notifications';
import type { XNotificationAction } from '@/components/x/notifications';
import { read } from '@/routes/notifications';

/* The bell in the header, filled with the notifications that come with each page. */
defineProps<{
    /** A red dot in place of the number. */
    dot?: boolean;
}>();

const page = usePage();
const notifications = useXNotifications();

// They fill the bell without a sound.
watch(
    () => page.props.notifications,
    (rows) => notifications.set(rows.map(fromLaravel)),
    { immediate: true },
);

/** The bell's buttons, such as Add to project on a request to join. Each one names its own address. */
function answer(action: XNotificationAction): void {
    const { url, method } = action as XNotificationAction & {
        url?: string;
        method?: 'post' | 'delete';
    };

    if (url) {
        router.visit(url, {
            method: method ?? 'post',
            preserveScroll: true,
        });
    }
}

function markAllRead(): void {
    router.post(read().url, {}, { preserveScroll: true });
}
</script>

<template>
    <XNotificationBell :dot @read-all="markAllRead" @action="answer" />
</template>
