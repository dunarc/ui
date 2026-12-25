<script setup lang="ts">
import { ArrowRight, Check, Laptop, Sparkles } from '@dunarc/icons';
import { Link, usePage } from '@inertiajs/vue3';
import { computed } from 'vue';
import { XAvatar } from '@/components/x/avatar';
import { XBadge } from '@/components/x/badge';
import { XButton } from '@/components/x/button';
import { XProgress } from '@/components/x/progress';
import { XStatusBadge, type XStatus } from '@/components/x/status-badge';
import type { DemoState } from '@/composables/useDemoData';
import { index as projects } from '@/routes/projects';
import type { DemoData } from '@/types/overview';

/* The overview's "Load demo data" card, while the app runs on your computer: ready, loading, then done. */
const props = defineProps<{
    demo: DemoData;
    state: DemoState;
    progress: { projects: number; activity: number; total: number };
}>();

defineEmits<{ load: []; dismiss: []; close: [] }>();

const page = usePage();
const user = computed(() => page.props.auth.user);

// Three of the sample projects, drawn small beside the words. Only a picture: screen readers skip it.
const samples: {
    name: string;
    colour: string;
    status: XStatus;
    progress: number;
}[] = [
    {
        name: 'Brand refresh',
        colour: '#1F6FCF',
        status: {
            label: 'On track',
            colour: 'success',
        },
        progress: 71,
    },
    {
        name: 'Mobile app v2',
        colour: '#00876C',
        status: {
            label: 'At risk',
            colour: 'warning',
        },
        progress: 43,
    },
    {
        name: 'Lagos launch',
        colour: '#C9541A',
        status: {
            label: 'Overdue',
            colour: 'danger',
        },
        progress: 88,
    },
];

const total = computed(() => props.progress.total || props.demo.total);

const steps = computed(() => [
    {
        key: 'projects',
        label: 'Projects and milestones',
        done: props.progress.projects,
    },
    {
        key: 'activity',
        label: 'A few weeks of activity',
        done: props.progress.activity,
    },
]);

function stepState(
    done: number,
    index: number,
): 'done' | 'running' | 'waiting' {
    if (done >= total.value) return 'done';
    if (
        done > 0 ||
        index === 0 ||
        (steps.value[index - 1]?.done ?? 0) >= total.value
    )
        return 'running';

    return 'waiting';
}
</script>

<template>
    <section
        aria-label="Demo data"
        :aria-busy="state === 'loading' || undefined"
        class="flex flex-wrap items-center gap-7 rounded-card border border-card-border bg-card p-5 sm:p-6"
    >
        <div class="flex min-w-0 flex-[1_1_26rem] flex-col gap-3.5">
            <template v-if="state === 'ready'">
                <XBadge tone="info" class="self-start">
                    <Laptop class="size-3.5" />
                    Only on this computer
                </XBadge>
                <div class="flex flex-col gap-2">
                    <h2
                        class="text-xl leading-tight font-semibold tracking-[-0.02em] sm:text-[1.375rem]"
                    >
                        See the app full of work before you start
                    </h2>
                    <p class="text-sm/relaxed text-muted-foreground">
                        Demo data adds {{ demo.total }} sample projects to your
                        account, with milestones and a few weeks of activity, so
                        every page has something to show. It all goes again with
                        one click.
                    </p>
                </div>
                <div class="flex flex-wrap items-center gap-2">
                    <XButton @click="$emit('load')">
                        <Sparkles class="size-4" />
                        Load demo data
                    </XButton>
                    <XButton
                        severity="neutral"
                        scheme="ghost"
                        @click="$emit('dismiss')"
                        >Not now</XButton
                    >
                </div>
                <p class="text-[0.8125rem]/relaxed text-muted-foreground">
                    The same as
                    <code
                        class="rounded-sm bg-muted px-1.5 py-0.5 font-mono text-xs break-all text-foreground"
                        >{{ demo.command }}</code
                    >. This card shows only while the app runs on your computer
                    and has no projects.
                </p>
            </template>

            <template v-else-if="state === 'loading'">
                <div class="flex flex-col gap-2">
                    <h2
                        class="text-xl leading-tight font-semibold tracking-[-0.02em]"
                    >
                        Adding demo data…
                    </h2>
                    <p class="text-sm/relaxed text-muted-foreground">
                        It takes a few seconds. The overview fills in when it is
                        done.
                    </p>
                </div>
                <ul class="flex flex-col gap-3 text-sm" role="list">
                    <li
                        v-for="(step, index) in steps"
                        :key="step.key"
                        class="flex flex-col gap-2"
                    >
                        <span class="flex items-center gap-2.5">
                            <span
                                v-if="stepState(step.done, index) === 'done'"
                                class="grid size-4.5 shrink-0 place-items-center rounded-full bg-success text-success-foreground"
                            >
                                <Check class="size-3" />
                            </span>
                            <span
                                v-else-if="
                                    stepState(step.done, index) === 'running'
                                "
                                class="size-4.5 shrink-0 animate-spin rounded-full border-2 border-border border-t-primary motion-reduce:animate-none"
                            />
                            <span
                                v-else
                                class="size-4.5 shrink-0 rounded-full border-[1.5px] border-dashed border-border-strong"
                            />
                            <span
                                :class="[
                                    'flex-1',
                                    stepState(step.done, index) === 'waiting' &&
                                        'text-muted-foreground',
                                ]"
                                >{{ step.label }}</span
                            >
                            <span
                                class="font-mono text-xs text-muted-foreground tabular-nums"
                                >{{ step.done }} of {{ total }}</span
                            >
                        </span>
                        <XProgress
                            v-if="stepState(step.done, index) === 'running'"
                            :value="step.done"
                            :max="total"
                            size="sm"
                            :label="step.label"
                            class="ml-7 w-auto"
                        />
                    </li>
                </ul>
                <div><XButton loading disabled>Loading…</XButton></div>
            </template>

            <template v-else>
                <span
                    class="grid size-10 place-items-center rounded-lg bg-success/12 text-success-ink"
                >
                    <Check class="size-5" />
                </span>
                <div class="flex flex-col gap-2">
                    <h2
                        class="text-xl leading-tight font-semibold tracking-[-0.02em]"
                    >
                        Demo data is in
                    </h2>
                    <p class="text-sm/relaxed text-muted-foreground">
                        {{ demo.count }} sample projects were added to your
                        account. Each one is marked Demo, so you can tell it
                        from your own work, and the strip at the top removes
                        them all.
                    </p>
                </div>
                <div class="flex flex-wrap gap-2">
                    <XButton as-child>
                        <Link :href="projects().url">
                            Open projects
                            <ArrowRight class="size-4" />
                        </Link>
                    </XButton>
                    <XButton severity="secondary" @click="$emit('close')">
                        Close
                    </XButton>
                </div>
            </template>
        </div>

        <div
            v-if="state === 'ready'"
            aria-hidden="true"
            class="hidden min-w-72 flex-[0_1_23.75rem] flex-col gap-3 self-stretch rounded-lg bg-muted p-5 sm:flex"
        >
            <div
                class="flex items-center justify-between text-xs text-muted-foreground"
            >
                <span>Sample projects</span>
                <span class="font-mono">{{ demo.total }} in all</span>
            </div>
            <div
                v-for="sample in samples"
                :key="sample.name"
                class="flex items-center gap-2.5 rounded-md border border-card-border bg-card px-3 py-2.5"
            >
                <span
                    class="size-2.5 shrink-0 rounded-[3px]"
                    :style="{ background: sample.colour }"
                />
                <span
                    class="min-w-0 flex-1 truncate text-[0.8125rem] font-medium"
                    >{{ sample.name }}</span
                >
                <XStatusBadge :status="sample.status" size="sm" hide-icon />
                <span
                    class="h-1.5 w-11 shrink-0 overflow-hidden rounded-full bg-muted"
                >
                    <span
                        class="block h-full bg-primary"
                        :style="{ width: `${sample.progress}%` }"
                    />
                </span>
                <XAvatar
                    v-if="user"
                    :name="user.name"
                    :src="user.avatar"
                    size="xs"
                    decorative
                />
            </div>
            <div class="text-xs text-muted-foreground">
                and {{ demo.total - samples.length }} more, with their
                milestones
            </div>
        </div>
    </section>
</template>
