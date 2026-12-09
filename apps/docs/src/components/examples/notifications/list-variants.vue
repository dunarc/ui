<script setup lang="ts">
import { XNotificationList } from '@/components/x/notifications';
</script>

<template>
    <!-- Each list sits in a card, as it would on a page. Links stay on this page. -->
    <div @click="(event) => (event.target as HTMLElement).closest('a') && event.preventDefault()" class="grid w-full max-w-3xl items-start gap-6 *:max-h-[30rem] *:overflow-hidden *:rounded-lg *:border *:border-border *:bg-card md:grid-cols-2">
        <XNotificationList variant="compact" />
        <XNotificationList variant="minimal" view-all-href="/notifications" />
    </div>
</template>
