<script setup lang="ts">
import { XActivityFeed, type XActivity } from '@/components/x/activity-feed';

/* What happened lately, from the activity log. */
defineProps<{ items: XActivity[]; sinceYesterday: boolean }>();
</script>

<template>
    <section
        class="flex min-w-0 flex-col rounded-card border border-card-border bg-card"
    >
        <div class="flex flex-col gap-0.75 px-5 pt-4.5 pb-2.5 sm:px-6">
            <h2 class="text-base font-semibold">While you were away</h2>
            <p class="text-[0.8125rem] text-muted-foreground">
                {{
                    sinceYesterday
                        ? 'Since yesterday, newest first'
                        : 'Quiet since yesterday. The latest, newest first'
                }}
            </p>
        </div>
        <XActivityFeed
            :items
            label="While you were away"
            class="px-5 pt-2 pb-4.5 sm:px-6"
        />
    </section>
</template>
