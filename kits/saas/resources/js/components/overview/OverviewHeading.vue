<script setup lang="ts">
import { CircleAlert, Clock, Plus, Refresh } from '@dunarc/icons';
import { Link, router } from '@inertiajs/vue3';
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { XButton } from '@/components/x/button';
import { useNewProject } from '@/composables/useNewProject';
import { index as projects } from '@/routes/projects';

/* The date, the greeting and, once there are projects, a few chips about what needs looking at. */
const props = defineProps<{
    date: string;
    greeting: string;
    counts: { overdue: number; dueThisWeek: number };
    /** Shows the chips. A new account has nothing to report. */
    live: boolean;
}>();

const newProject = useNewProject();

// Open projects with the earliest due date first, so the overdue ones lead.
const overdueUrl = projects({
    query: { status: ['planned', 'on_track', 'at_risk'], sort: 'due' },
}).url;
const thisWeekUrl = projects({ query: { view: 'due-this-week' } }).url;

// "Updated just now" moves on each minute; pressing it loads fresh figures.
const loadedAt = ref(0);
const now = ref(0);
const refreshing = ref(false);
let timer: ReturnType<typeof setInterval> | undefined;

onMounted(() => {
    loadedAt.value = now.value = Date.now();
    timer = setInterval(() => (now.value = Date.now()), 30_000);
});
onBeforeUnmount(() => clearInterval(timer));
watch(
    () => props.counts,
    () => (loadedAt.value = now.value = Date.now()),
);

const updated = computed(() => {
    const minutes = Math.floor((now.value - loadedAt.value) / 60_000);

    if (minutes < 1) return 'Updated just now';

    return minutes === 1
        ? 'Updated a minute ago'
        : `Updated ${minutes} minutes ago`;
});

function refresh(): void {
    refreshing.value = true;
    router.reload({ onFinish: () => (refreshing.value = false) });
}

const plural = (count: number, one: string, many: string) =>
    `${count} ${count === 1 ? one : many}`;
</script>

<template>
    <section class="flex flex-wrap items-end gap-4">
        <div class="flex min-w-65 flex-1 flex-col gap-2.5">
            <span
                class="font-mono text-xs tracking-[0.08em] text-muted-foreground uppercase"
                >{{ date }}</span
            >
            <h1
                class="text-[2rem] leading-[1.05] font-semibold tracking-[-0.035em] sm:text-[2.625rem]"
            >
                {{ greeting }}
            </h1>
            <div v-if="live" class="mt-1.5 flex flex-wrap gap-2">
                <button
                    type="button"
                    class="inline-flex h-8 items-center gap-2 rounded-full border border-card-border bg-card pr-3 pl-2.5 text-[0.8125rem] text-muted-foreground hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                    :aria-busy="refreshing || undefined"
                    @click="refresh"
                >
                    <Refresh
                        v-if="refreshing"
                        class="size-3.5 animate-spin motion-reduce:animate-none"
                    />
                    <span v-else class="size-1.75 rounded-full bg-success" />
                    {{ updated }}
                </button>
                <Link
                    v-if="counts.overdue"
                    :href="overdueUrl"
                    class="inline-flex h-8 items-center gap-2 rounded-full border border-card-border bg-card pr-3 pl-1.5 text-[0.8125rem] hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                    <span
                        class="grid size-5 place-items-center rounded-full bg-destructive/10 text-destructive-ink"
                    >
                        <CircleAlert class="size-3" />
                    </span>
                    {{
                        plural(
                            counts.overdue,
                            'project overdue',
                            'projects overdue',
                        )
                    }}
                </Link>
                <Link
                    v-if="counts.dueThisWeek"
                    :href="thisWeekUrl"
                    class="inline-flex h-8 items-center gap-2 rounded-full border border-card-border bg-card pr-3 pl-1.5 text-[0.8125rem] hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                    <span
                        class="grid size-5 place-items-center rounded-full bg-warning/15 text-warning-ink"
                    >
                        <Clock class="size-3" />
                    </span>
                    {{ counts.dueThisWeek }} due this week
                </Link>
            </div>
        </div>
        <XButton @click="newProject.start()">
            <Plus class="size-4" />
            New project
        </XButton>
    </section>
</template>
