<script setup lang="ts">
import { ChartBar } from '@dunarc/icons';
import { Head, router, usePage } from '@inertiajs/vue3';
import { computed } from 'vue';
import DemoDataCard from '@/components/overview/DemoDataCard.vue';
import DemoDataStrip from '@/components/overview/DemoDataStrip.vue';
import DueDates from '@/components/overview/DueDates.vue';
import NextProjectStrip from '@/components/overview/NextProjectStrip.vue';
import ProjectProgress from '@/components/overview/ProjectProgress.vue';
import ProjectsTable from '@/components/overview/ProjectsTable.vue';
import SetupSteps from '@/components/overview/SetupSteps.vue';
import ShareTiles from '@/components/overview/ShareTiles.vue';
import TeamCard from '@/components/overview/TeamCard.vue';
import WaitingBanner from '@/components/overview/WaitingBanner.vue';
import { useDemoData } from '@/composables/useDemoData';
import { overviewSummary } from '@/lib/summaries';
import { dismiss } from '@/routes/demo';
import type { OverviewProps } from '@/types/overview';

// The greeting is the title at the top of the page.
defineOptions({
    layout: (props: OverviewProps) => ({
        title: props.greeting,
        summary: overviewSummary(props),
    }),
});

/* Everything here is counted on the server, in app/Support/Overview.php. */
const props = defineProps<OverviewProps>();

/** Every project, as the side menu counts them. */
const total = computed(() => usePage().props.menu?.projects ?? 0);

const demoData = useDemoData();

// The card stays through loading and "done", even though the account has projects by then.
const showCard = computed(
    () =>
        props.demo !== null &&
        (props.demo.card || demoData.state.value !== 'ready'),
);
const showStrip = computed(
    () =>
        props.demo !== null &&
        props.demo.count > 0 &&
        demoData.state.value === 'ready',
);

function notNow(): void {
    router.post(dismiss().url, {}, { preserveScroll: true });
}
</script>

<template>
    <Head title="Overview" />

    <div class="mx-auto flex w-full max-w-330 flex-col gap-3 md:gap-4 md:px-2">
        <DemoDataStrip v-if="showStrip && demo" :count="demo.count" />
        <DemoDataCard
            v-if="showCard && demo"
            :demo
            :state="demoData.state.value"
            :progress="demoData.progress"
            class="[&_.x-button]:rounded-full [&>div+div]:bg-primary/11"
            @load="demoData.load"
            @dismiss="notNow"
            @close="demoData.close"
        />

        <template v-if="setup">
            <div
                class="grid gap-3 md:gap-4 xl:grid-cols-[minmax(0,1.62fr)_minmax(0,1fr)]"
            >
                <SetupSteps :steps="setup" />
                <DueDates :due empty />
            </div>
            <ShareTiles :figures empty />
            <p
                class="flex items-center gap-2 px-1 text-[0.8125rem] text-muted-foreground"
            >
                <ChartBar class="size-4 shrink-0" />
                Figures and the throughput chart fill in once projects start and
                finish.
            </p>
        </template>

        <template v-else>
            <NextProjectStrip :project="next" />
            <ShareTiles :figures />
            <div
                class="grid gap-3 md:gap-4 xl:grid-cols-[minmax(0,1.62fr)_minmax(0,1fr)]"
            >
                <ProjectProgress
                    v-if="progress && throughput"
                    :progress
                    :throughput
                />
                <DueDates :due />
                <section
                    v-if="recent"
                    class="flex min-w-0 flex-col rounded-card border border-card-border bg-card p-2.5"
                >
                    <WaitingBanner :items="waiting" />
                    <ProjectsTable :rows="recent.rows" :total />
                </section>
                <TeamCard
                    v-if="activity"
                    :items="activity.items"
                    :since-yesterday="activity.sinceYesterday"
                />
            </div>
        </template>
    </div>
</template>
