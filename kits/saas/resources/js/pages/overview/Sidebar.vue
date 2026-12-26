<script setup lang="ts">
import { ChartBar } from '@dunarc/icons';
import { Head, router } from '@inertiajs/vue3';
import { computed } from 'vue';
import DemoDataCard from '@/components/overview/DemoDataCard.vue';
import DemoDataStrip from '@/components/overview/DemoDataStrip.vue';
import FigureTiles from '@/components/overview/FigureTiles.vue';
import OverviewHeading from '@/components/overview/OverviewHeading.vue';
import RecentActivity from '@/components/overview/RecentActivity.vue';
import RecentProjects from '@/components/overview/RecentProjects.vue';
import SetupChecklist from '@/components/overview/SetupChecklist.vue';
import ThroughputCard from '@/components/overview/ThroughputCard.vue';
import WaitingCard from '@/components/overview/WaitingCard.vue';
import { useDemoData } from '@/composables/useDemoData';
import { dismiss } from '@/routes/demo';
import type { OverviewProps } from '@/types/overview';

defineOptions({ layout: { title: 'Overview' } });

/* Everything here is counted on the server, in app/Support/Overview.php. */
const props = defineProps<OverviewProps>();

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

    <div class="mx-auto flex w-full max-w-330 flex-col gap-6 md:px-2 md:py-4">
        <OverviewHeading :date :greeting :counts :live="hasProjects" />

        <DemoDataStrip v-if="showStrip && demo" :count="demo.count" />
        <DemoDataCard
            v-if="showCard && demo"
            :demo
            :state="demoData.state.value"
            :progress="demoData.progress"
            @load="demoData.load"
            @dismiss="notNow"
            @close="demoData.close"
        />

        <div v-if="setup" class="flex flex-wrap items-stretch gap-4">
            <SetupChecklist :steps="setup" class="flex-[3_1_32rem]" />
            <WaitingCard :items="waiting" class="flex-[2_1_20rem]" />
        </div>

        <div class="flex flex-col gap-2.5">
            <FigureTiles :figures />
            <p
                v-if="!hasProjects"
                class="flex items-center gap-2 text-[0.8125rem] text-muted-foreground"
            >
                <ChartBar class="size-4" />
                Figures and the throughput chart fill in once projects start and
                finish.
            </p>
        </div>

        <template v-if="hasProjects">
            <section class="flex flex-wrap items-stretch gap-3.5">
                <ThroughputCard
                    v-if="throughput"
                    :throughput
                    class="flex-[2_1_37.5rem]"
                />
                <WaitingCard :items="waiting" class="flex-[1_1_21rem]" />
            </section>
            <section class="flex flex-wrap items-stretch gap-3.5">
                <RecentProjects
                    v-if="recent"
                    :rows="recent.rows"
                    :recent-only="recent.recentOnly"
                    class="flex-[2_1_37.5rem]"
                />
                <RecentActivity
                    v-if="activity"
                    :items="activity.items"
                    :since-yesterday="activity.sinceYesterday"
                    class="flex-[1_1_21rem]"
                />
            </section>
        </template>
    </div>
</template>
