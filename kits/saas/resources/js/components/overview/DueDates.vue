<script setup lang="ts">
import { Calendar, ChevronLeft, ChevronRight, Inbox } from '@dunarc/icons';
import { Link, router } from '@inertiajs/vue3';
import { computed, ref } from 'vue';
import { XButton } from '@/components/x/button';
import { index as projectsPage, show } from '@/routes/projects';
import type { DueWeek } from '@/types/overview';
import { queryParams } from '@/wayfinder';
import CardHeading from './CardHeading.vue';

/* A week of due dates. Pressing a day shows only what is due then, and the arrows move a week at a time. */
const props = defineProps<{
    due: DueWeek;
    /** Before the first project: the days only. */
    empty?: boolean;
}>();

/** How many projects fit before "more". */
const ROWS = 4;

const picked = ref<string | null>(null);
const loading = ref(false);

const matching = computed(() =>
    picked.value === null
        ? props.due.projects
        : props.due.projects.filter((project) => project.date === picked.value),
);
const shown = computed(() => matching.value.slice(0, ROWS));

// Open projects with the earliest due date first.
const allUrl =
    projectsPage.url() +
    queryParams({
        query: {
            status: ['planned', 'on_track', 'at_risk'],
            sort: 'due',
        },
    });

const kinds = {
    overdue: {
        label: 'Overdue',
        class: 'bg-destructive/10 text-destructive-ink',
    },
    today: { label: 'Today', class: 'bg-warning/15 text-warning-ink' },
    later: { label: 'Soon', class: 'bg-muted text-muted-foreground' },
};

function pick(date: string): void {
    picked.value = picked.value === date ? null : date;
}

function move(weeks: number): void {
    loading.value = true;
    router.reload({
        only: ['due'],
        data: { week: props.due.week + weeks },
        preserveUrl: true,
        onSuccess: () => (picked.value = null),
        onFinish: () => (loading.value = false),
    });
}

/** Today is filled until another day is picked. */
const filled = (day: DueWeek['days'][number]) =>
    picked.value === null ? day.today : picked.value === day.date;

function dayClass(day: DueWeek['days'][number]): string {
    if (filled(day)) {
        return 'bg-foreground text-background';
    }

    if (day.today) {
        return 'bg-muted';
    }

    return props.empty ? '' : 'hover:bg-muted';
}

const left = (count: number) =>
    `${count} ${count === 1 ? 'milestone' : 'milestones'} left`;
</script>

<template>
    <section
        :aria-busy="loading || undefined"
        class="flex min-w-0 flex-col rounded-card border border-card-border bg-card px-3.5 py-4 md:p-4.5"
    >
        <CardHeading :icon="Calendar" title="Due dates" :note="due.month">
            <div v-if="!empty" class="flex gap-2">
                <XButton
                    icon
                    size="sm"
                    severity="secondary"
                    shape="pill"
                    class="size-9"
                    aria-label="A week earlier"
                    @click="move(-1)"
                >
                    <ChevronLeft class="size-4" />
                </XButton>
                <XButton
                    icon
                    size="sm"
                    severity="secondary"
                    shape="pill"
                    class="size-9"
                    aria-label="A week later"
                    @click="move(1)"
                >
                    <ChevronRight class="size-4" />
                </XButton>
            </div>
        </CardHeading>

        <div
            role="group"
            :aria-label="empty ? 'This week' : 'Pick a day'"
            class="mt-3.5 mb-3 grid grid-cols-7 gap-1"
        >
            <component
                :is="empty ? 'span' : 'button'"
                v-for="day in due.days"
                :key="day.date"
                :type="empty ? undefined : 'button'"
                :aria-pressed="empty ? undefined : picked === day.date"
                :aria-label="
                    empty
                        ? undefined
                        : `${day.long}${day.count ? `, ${day.count} due` : ''}`
                "
                :aria-current="day.today ? 'date' : undefined"
                :class="[
                    'flex flex-col items-center gap-px rounded-lg pt-2 pb-1.75',
                    dayClass(day),
                    !empty &&
                        'transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
                ]"
                @click="!empty && pick(day.date)"
            >
                <span
                    :class="[
                        'text-xs',
                        filled(day) ? 'opacity-70' : 'text-muted-foreground',
                    ]"
                    >{{ day.weekday }}</span
                >
                <span class="font-semibold tabular-nums">{{ day.day }}</span>
                <span
                    :class="[
                        'mt-0.75 size-1.25 rounded-full',
                        day.count &&
                            (filled(day) ? 'bg-current' : 'bg-primary-ink'),
                    ]"
                    aria-hidden="true"
                />
            </component>
        </div>

        <div
            v-if="empty"
            class="flex min-h-52 flex-1 flex-col items-center justify-center gap-1 rounded-lg border border-dashed border-border p-5 text-center text-[0.8125rem] text-muted-foreground"
        >
            <Inbox class="mb-2 size-6.5" aria-hidden="true" />
            <span class="text-sm font-semibold text-foreground"
                >Nothing waiting on you</span
            >
            <span class="max-w-60"
                >Projects that are late or due this week show up here.</span
            >
        </div>
        <ul v-else role="list" class="flex min-h-77 flex-col gap-2">
            <li
                v-for="project in shown"
                :key="project.key"
                class="flex min-h-15.5 items-center gap-3 rounded-lg border border-border py-2 pr-3 pl-3.5"
            >
                <span
                    class="h-9 w-1 shrink-0 rounded-full"
                    :style="{ background: project.colour }"
                    aria-hidden="true"
                />
                <span class="flex min-w-0 flex-1 flex-col leading-snug">
                    <span class="text-xs text-muted-foreground">{{
                        project.due
                    }}</span>
                    <Link
                        :href="show({ project: project.key }).url"
                        class="truncate text-sm font-semibold hover:underline"
                        >{{ project.name }}</Link
                    >
                    <span class="truncate text-xs text-muted-foreground"
                        >{{ project.key }} ·
                        <template v-if="project.left"
                            >{{ left(project.left) }} · </template
                        >{{ project.lead }}</span
                    >
                </span>
                <span
                    :class="[
                        'inline-flex h-6 shrink-0 items-center rounded-full px-2.5 text-xs font-medium',
                        kinds[project.urgency].class,
                    ]"
                    >{{ kinds[project.urgency].label }}</span
                >
            </li>
            <li
                v-if="!matching.length"
                class="rounded-lg border border-dashed border-border px-3 py-6.5 text-center text-sm text-muted-foreground"
            >
                {{
                    picked
                        ? 'Nothing is due that day.'
                        : 'Nothing is due this week.'
                }}
            </li>
        </ul>
        <Link
            v-if="matching.length > ROWS"
            :href="allUrl"
            class="mt-2.5 self-center text-[0.8125rem] font-medium text-primary-ink hover:underline"
        >
            {{ matching.length - ROWS }} more
        </Link>
    </section>
</template>
