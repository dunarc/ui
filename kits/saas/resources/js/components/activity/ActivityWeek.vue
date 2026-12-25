<script setup lang="ts">
import { XKpiTile } from '@/components/x/kpi-tile';
import type { ActivityWeek } from '@/types/activity';

/* The last seven days in four small numbers, beside an activity feed. */
defineProps<{
    week: ActivityWeek;
    /** The last tile: milestones on a project, projects on the Activity page. */
    doneLabel: string;
}>();
</script>

<template>
    <section
        class="flex flex-col gap-3 rounded-card border border-card-border bg-card p-4"
        aria-labelledby="week-title"
    >
        <h2
            id="week-title"
            class="text-[0.8125rem] font-medium text-muted-foreground"
        >
            This week
        </h2>
        <div class="grid grid-cols-2 gap-2.5">
            <XKpiTile
                variant="inset"
                value-first
                label="Comments"
                :value="week.comments"
            />
            <XKpiTile
                variant="inset"
                value-first
                label="Changes"
                :value="week.changes"
            />
            <XKpiTile
                variant="inset"
                value-first
                label="Files added"
                :value="week.files"
            />
            <XKpiTile
                variant="inset"
                value-first
                :label="doneLabel"
                :value="week.done"
            />
        </div>
    </section>
</template>
