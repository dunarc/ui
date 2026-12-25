<script setup lang="ts">
import {
    ArrowRight,
    CircleAlert,
    Clock,
    Hourglass,
    Inbox,
} from '@dunarc/icons';
// @kit teams
import { UserPlus } from '@dunarc/icons';
// @end
import { Link } from '@inertiajs/vue3';
import { computed, type Component } from 'vue';
import { XEmptyState } from '@/components/x/empty-state';
import { index as projects, show } from '@/routes/projects';
import type { WaitingItem } from '@/types/overview';
import { queryParams } from '@/wayfinder';

/* Projects that need you soon: late ones first, then today's, then the rest of the week. */
const props = defineProps<{ items: WaitingItem[] }>();

// Open projects with the earliest due date first: the same ones, and the rest after them.
const queue =
    projects.url() +
    queryParams({
        query: {
            status: ['planned', 'on_track', 'at_risk'],
            sort: 'due',
        },
    });

const kinds = {
    overdue: {
        label: 'Overdue',
        icon: CircleAlert,
        ring: 'var(--color-destructive)',
        badge: 'bg-destructive/10 text-destructive-ink',
    },
    today: {
        label: 'Today',
        icon: Clock,
        ring: 'var(--color-warning)',
        badge: 'bg-warning/15 text-warning-ink',
    },
    later: {
        label: 'Soon',
        icon: Hourglass,
        ring: 'var(--color-border-strong)',
        badge: 'bg-muted text-muted-foreground',
    },
} as const;

/** Where an item goes, and its icon: a project's own page, unless the item says otherwise. */
function target(item: WaitingItem): { href: string; icon: Component } {
    let found = {
        href: show({ project: item.key }).url,
        icon: kinds[item.badge].icon as Component,
    };
    // @kit teams
    if (item.kind === 'request') {
        found = {
            href: item.href ?? found.href,
            icon: UserPlus,
        };
    }
    // @end

    return found;
}

const counts = computed(() =>
    (['overdue', 'today', 'later'] as const).map((kind) => ({
        kind,
        ...kinds[kind],
        count: props.items.filter((item) => item.badge === kind).length,
    })),
);
</script>

<template>
    <section
        class="flex min-w-0 flex-col rounded-card border border-card-border bg-card"
    >
        <div class="flex flex-col gap-1 px-5 pt-5 pb-3.5 sm:px-6">
            <div class="flex items-center gap-2.5">
                <h2 class="text-base font-semibold">Waiting on you</h2>
                <span
                    :class="[
                        'ml-auto grid h-6 min-w-6 place-items-center rounded-full px-1.75 font-mono text-xs font-medium',
                        counts[0]!.count > 0
                            ? 'bg-destructive/10 text-destructive-ink'
                            : 'bg-muted text-muted-foreground',
                    ]"
                    >{{ items.length }}</span
                >
            </div>
            <span
                v-if="items.length"
                class="text-[0.8125rem] text-muted-foreground"
                >Most urgent first</span
            >
        </div>

        <template v-if="items.length">
            <div
                class="flex flex-col gap-2 px-5 pb-2 sm:px-6"
                aria-hidden="true"
            >
                <div class="flex h-1.5 gap-0.75">
                    <span
                        v-for="part in counts.filter((part) => part.count > 0)"
                        :key="part.kind"
                        class="rounded-full"
                        :style="{ flex: part.count, background: part.ring }"
                    />
                </div>
                <div class="flex gap-3.5 text-xs text-muted-foreground">
                    <span v-for="part in counts" :key="part.kind">
                        {{ part.label }}
                        <b class="font-mono font-medium text-foreground">{{
                            part.count
                        }}</b>
                    </span>
                </div>
            </div>
            <ul class="flex flex-col px-2.5 py-1.5 pb-3" role="list">
                <li v-for="item in items" :key="item.id">
                    <Link
                        :href="target(item).href"
                        class="flex items-center gap-3.25 rounded-lg px-3 py-2.75 hover:bg-muted focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
                    >
                        <span
                            class="relative grid size-9.5 shrink-0 place-items-center text-muted-foreground"
                            aria-hidden="true"
                        >
                            <svg
                                viewBox="0 0 38 38"
                                class="absolute inset-0 -rotate-90"
                            >
                                <circle
                                    cx="19"
                                    cy="19"
                                    r="16"
                                    fill="none"
                                    stroke="var(--color-border)"
                                    stroke-width="2.5"
                                />
                                <circle
                                    cx="19"
                                    cy="19"
                                    r="16"
                                    fill="none"
                                    :stroke="kinds[item.badge].ring"
                                    stroke-width="2.5"
                                    stroke-linecap="round"
                                    pathLength="100"
                                    :stroke-dasharray="`${item.urgency} 100`"
                                />
                            </svg>
                            <component :is="target(item).icon" class="size-4" />
                        </span>
                        <span class="flex min-w-0 flex-1 flex-col gap-0.75">
                            <span class="text-sm leading-snug font-medium">{{
                                item.title
                            }}</span>
                            <span
                                class="font-mono text-xs text-muted-foreground"
                                >{{ item.meta }}</span
                            >
                        </span>
                        <span
                            :class="[
                                'inline-flex h-6 shrink-0 items-center gap-1.5 rounded-full px-2.25 text-xs font-medium',
                                kinds[item.badge].badge,
                            ]"
                        >
                            <span class="size-1.5 rounded-full bg-current" />
                            {{ kinds[item.badge].label }}
                        </span>
                    </Link>
                </li>
            </ul>
        </template>

        <Link
            v-if="items.length"
            :href="queue"
            class="mt-auto flex items-center justify-between border-t border-border px-5 py-3.75 text-[0.8125rem] font-medium hover:bg-muted focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring sm:px-6"
        >
            Open my queue
            <ArrowRight class="size-4 text-muted-foreground" />
        </Link>

        <div v-else class="flex flex-1 px-5 pb-5 sm:px-6">
            <XEmptyState
                variant="panel"
                :icon="Inbox"
                title="Nothing waiting on you"
                description="Projects that are late or due this week show up here."
                class="flex-1"
            />
        </div>
    </section>
</template>
