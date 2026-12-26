<script setup lang="ts">
import { ChartBar } from '@dunarc/icons';
import { Link } from '@inertiajs/vue3';
import { computed, ref } from 'vue';
import { XBarChart } from '@/components/x/chart';
import { XProgress } from '@/components/x/progress';
import { XSelectButton } from '@/components/x/select-button';
import { show } from '@/routes/projects';
import type { ProjectsProgress, Throughput } from '@/types/overview';
import CardHeading from './CardHeading.vue';

/* The projects due first and how far each one is, or the projects started and completed each week. */
const props = defineProps<{
    progress: ProjectsProgress;
    throughput: Throughput;
}>();

const view = ref<'progress' | 'throughput'>('progress');
const options = [
    { value: 'progress', label: 'Progress' },
    { value: 'throughput', label: 'Throughput' },
];

const series = [
    { key: 'started', label: 'Started', color: 'var(--color-primary)' },
    {
        key: 'completed',
        label: 'Completed',
        color: 'color-mix(in oklab, var(--color-primary) 35%, var(--color-card))',
    },
];

const weeks = computed(() => props.throughput.weeks);
const percent = computed(() => {
    const { done, total } = props.progress.whole;

    return total === 0 ? 0 : Math.round((done / total) * 100);
});
const dueClass = {
    overdue: 'font-medium text-destructive-ink',
    today: 'font-medium text-warning-ink',
    later: 'text-muted-foreground',
};
</script>

<template>
    <section
        class="flex min-w-0 flex-col gap-4 rounded-card border border-card-border bg-card px-3.5 py-4 md:p-4.5"
    >
        <CardHeading
            :icon="ChartBar"
            title="Project progress"
            :note="
                view === 'progress'
                    ? 'Active projects, soonest due first'
                    : `${weeks.started} started in ${weeks.span} weeks`
            "
        >
            <div class="max-md:w-full">
                <XSelectButton
                    v-model="view"
                    :options
                    size="sm"
                    aria-label="What to show"
                    class="max-md:w-full"
                />
            </div>
        </CardHeading>
        <div
            class="grid flex-1 gap-4 md:grid-cols-[minmax(0,1fr)_13.25rem] xl:max-[85rem]:grid-cols-[minmax(0,1fr)_10.5rem]"
        >
            <ul
                v-if="view === 'progress'"
                role="list"
                class="flex flex-col gap-0.5"
            >
                <li
                    v-for="(row, index) in progress.rows"
                    :key="row.key"
                    :class="[
                        'grid min-h-15 grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3.5 gap-y-1.5 rounded-lg p-3 md:max-h-20 md:flex-1 md:grid-cols-[minmax(0,8.5rem)_minmax(0,1fr)_2.75rem_6.75rem] md:py-0 xl:max-[85rem]:grid-cols-[6.5rem_minmax(0,1fr)_2.75rem_6.75rem]',
                        index === 0 && 'bg-muted',
                    ]"
                >
                    <span class="flex min-w-0 flex-col">
                        <Link
                            :href="show({ project: row.key }).url"
                            class="truncate text-sm font-medium hover:underline"
                            >{{ row.name }}</Link
                        >
                        <span class="truncate text-xs text-muted-foreground">{{
                            row.milestones.total
                                ? `${row.milestones.done} of ${row.milestones.total} milestones`
                                : 'No milestones'
                        }}</span>
                    </span>
                    <XProgress
                        :value="row.progress"
                        size="sm"
                        :color="
                            index === 0
                                ? 'var(--primary)'
                                : 'var(--border-strong)'
                        "
                        :label="`${row.name}, done`"
                        :class="[
                            'max-md:order-last max-md:col-span-2',
                            index === 0 && 'bg-border',
                        ]"
                    />
                    <span
                        class="text-right text-sm font-semibold tabular-nums max-md:hidden"
                        >{{ row.progress }}%</span
                    >
                    <span
                        :class="[
                            'text-right text-[0.8125rem] whitespace-nowrap',
                            dueClass[row.urgency],
                        ]"
                        >{{ row.due ?? 'No due date'
                        }}{{ row.urgency === 'overdue' ? ' · late' : '' }}</span
                    >
                </li>
            </ul>
            <p
                v-if="view === 'progress' && !progress.rows.length"
                class="grid place-items-center rounded-lg border border-dashed border-border p-6 text-center text-sm text-muted-foreground"
            >
                Every project is done.
            </p>
            <div v-if="view === 'throughput'" class="min-w-0">
                <XBarChart
                    :data="weeks.points"
                    x="label"
                    :series
                    :height="300"
                    :label="`Projects started and completed in each of the last ${weeks.span} weeks.`"
                />
            </div>
            <div
                class="flex items-center gap-4 rounded-lg bg-muted p-4.5 md:flex-col md:justify-evenly"
            >
                <XProgress
                    variant="ring"
                    :value="percent"
                    color="var(--primary)"
                    :label="`${progress.whole.unit} done`"
                    class="size-26 md:size-32 [&_circle:first-child]:stroke-border"
                >
                    <span class="flex flex-col items-center">
                        <span
                            class="text-2xl leading-tight font-semibold tracking-[-0.03em]"
                            >{{ percent }}%</span
                        >
                        <span class="font-normal text-muted-foreground"
                            >done</span
                        >
                    </span>
                </XProgress>
                <dl class="flex w-full min-w-0 flex-col gap-2 text-[0.8125rem]">
                    <div
                        class="flex flex-col-reverse border-b border-border pb-2"
                    >
                        <dt class="text-muted-foreground">
                            {{ progress.whole.unit }} done
                        </dt>
                        <dd
                            class="text-lg font-semibold tracking-[-0.02em] tabular-nums"
                        >
                            {{ progress.whole.done }} of
                            {{ progress.whole.total }}
                        </dd>
                    </div>
                    <div class="flex justify-between gap-2">
                        <dt class="text-muted-foreground">On time</dt>
                        <dd class="font-semibold tabular-nums">
                            {{
                                throughput.onTime === null
                                    ? '–'
                                    : `${throughput.onTime}%`
                            }}
                        </dd>
                    </div>
                    <div class="flex justify-between gap-2">
                        <dt class="text-muted-foreground">Average length</dt>
                        <dd
                            class="font-semibold whitespace-nowrap tabular-nums"
                        >
                            {{
                                throughput.averageLength === null
                                    ? '–'
                                    : `${throughput.averageLength} ${throughput.averageLength === 1 ? 'day' : 'days'}`
                            }}
                        </dd>
                    </div>
                </dl>
            </div>
        </div>
    </section>
</template>
