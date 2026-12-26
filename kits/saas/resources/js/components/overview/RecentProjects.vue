<script setup lang="ts">
import { Link } from '@inertiajs/vue3';
import { XAvatar } from '@/components/x/avatar';
import { XBadge } from '@/components/x/badge';
import { XButton } from '@/components/x/button';
import { XProgress } from '@/components/x/progress';
import { XSimpleTable } from '@/components/x/simple-table';
import { XStatusBadge } from '@/components/x/status-badge';
import { index as projects, show } from '@/routes/projects';
import type { RecentProject } from '@/types/overview';

/* The projects changed most lately. */
defineProps<{ rows: RecentProject[]; recentOnly: boolean }>();

const columns = [
    {
        key: 'name',
        label: 'Project',
        class: 'w-[36%]',
    },
    {
        key: 'status',
        label: 'Status',
        class: 'w-[16%]',
    },
    {
        key: 'owner',
        label: 'Owner',
        class: 'w-[20%]',
    },
    {
        key: 'due',
        label: 'Due',
        class: 'w-[12%]',
    },
    {
        key: 'progress',
        label: 'Progress',
        class: 'w-[16%]',
    },
];
</script>

<template>
    <section
        class="flex min-w-0 flex-col overflow-hidden rounded-card border border-card-border bg-card"
    >
        <div
            class="flex flex-wrap items-center gap-3 border-b border-border px-5 py-4.5 sm:px-6"
        >
            <div class="flex flex-1 flex-col gap-0.75">
                <h2 class="text-base font-semibold">Recent projects</h2>
                <p class="text-[0.8125rem] text-muted-foreground">
                    {{
                        recentOnly
                            ? 'Changed in the last 7 days'
                            : 'The ones changed most lately'
                    }}
                </p>
            </div>
            <XButton as-child size="sm" severity="secondary" scheme="outline">
                <Link :href="projects().url">All projects</Link>
            </XButton>
        </div>
        <XSimpleTable
            :columns
            :rows
            label="Recent projects"
            class="rounded-none"
        >
            <template #cell-name="{ row }">
                <div class="flex items-center gap-2.75">
                    <XAvatar
                        :name="row.name"
                        shape="square"
                        size="sm"
                        :color="row.colour"
                        decorative
                    />
                    <span class="flex min-w-0 flex-col gap-0.5">
                        <Link
                            :href="show({ project: row.key }).url"
                            class="truncate font-medium hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                            >{{ row.name }}</Link
                        >
                        <span
                            class="flex items-center gap-1.5 font-mono text-xs text-muted-foreground"
                        >
                            {{ row.key }}
                            <XBadge
                                v-if="row.demo"
                                tone="info"
                                class="px-1.5 py-0 font-sans text-[0.6875rem]"
                                >Demo</XBadge
                            >
                        </span>
                    </span>
                </div>
            </template>
            <template #cell-status="{ row }">
                <XStatusBadge :status="row.status" scheme="dot" size="sm" />
            </template>
            <template #cell-owner="{ row }">
                <span class="flex items-center gap-2">
                    <XAvatar
                        :name="row.owner.name"
                        :src="row.owner.avatar"
                        size="xs"
                        decorative
                    />
                    <span class="truncate">{{ row.owner.name }}</span>
                </span>
            </template>
            <template #cell-due="{ row }">
                <span
                    :class="[
                        'font-mono text-xs whitespace-nowrap',
                        row.late
                            ? 'text-destructive-ink'
                            : 'text-muted-foreground',
                    ]"
                    >{{ row.due ?? '—' }}</span
                >
            </template>
            <template #cell-progress="{ row }">
                <span class="flex items-center gap-2.25">
                    <XProgress
                        :value="row.progress"
                        size="sm"
                        :tone="row.progress === 100 ? 'success' : 'primary'"
                        :label="`${row.name}, done`"
                        class="flex-1"
                    />
                    <span
                        class="w-9 text-right font-mono text-xs text-muted-foreground"
                        >{{ row.progress }}%</span
                    >
                </span>
            </template>
        </XSimpleTable>
    </section>
</template>
