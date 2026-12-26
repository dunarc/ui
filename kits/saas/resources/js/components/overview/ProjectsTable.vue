<script setup lang="ts">
import { Link } from '@inertiajs/vue3';
import { XAvatar } from '@/components/x/avatar';
import { XBadge } from '@/components/x/badge';
import { XProgress } from '@/components/x/progress';
import { XSimpleTable } from '@/components/x/simple-table';
import { XStatusBadge } from '@/components/x/status-badge';
import { index as projects, show } from '@/routes/projects';
import type { RecentProject } from '@/types/overview';

/* The projects changed most lately. On phones each one is a short row of its own. */
defineProps<{ rows: RecentProject[]; total: number }>();

const columns = [
    {
        key: 'name',
        label: 'Project',
        class: 'w-[29%]',
    },
    {
        key: 'owner',
        label: 'Lead',
        class: 'w-[16%]',
    },
    {
        key: 'status',
        label: 'Status',
        class: 'w-[17%]',
    },
    {
        key: 'progress',
        label: 'Progress',
        class: 'w-[24%]',
    },
    {
        key: 'due',
        label: 'Due',
        class: 'w-[14%]',
    },
];
</script>

<template>
    <div class="flex min-w-0 flex-col gap-1.5 px-1.5 pt-4 pb-1 md:px-2.5">
        <div class="flex items-center gap-3">
            <h2 class="flex-1 text-[0.96875rem] font-semibold">
                Recent projects
            </h2>
            <Link
                :href="projects().url"
                class="text-[0.8125rem] font-medium text-primary-ink hover:underline"
                >All {{ total }} projects</Link
            >
        </div>
        <ul role="list" class="flex flex-col md:hidden">
            <li
                v-for="row in rows"
                :key="row.id"
                class="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-2 border-t border-border py-3"
            >
                <span class="flex min-w-0 items-center gap-2.5">
                    <span
                        class="size-2.5 shrink-0 rounded-[3px]"
                        :style="{ background: row.colour }"
                        aria-hidden="true"
                    />
                    <Link
                        :href="show({ project: row.key }).url"
                        class="truncate text-sm font-medium"
                        >{{ row.name }}</Link
                    >
                </span>
                <XStatusBadge :status="row.status" size="sm" hide-icon />
                <span class="flex items-center gap-2.5">
                    <XProgress
                        :value="row.progress"
                        size="sm"
                        color="var(--foreground)"
                        :label="`${row.name}, done`"
                    />
                    <span class="w-9 text-xs tabular-nums"
                        >{{ row.progress }}%</span
                    >
                </span>
                <span
                    :class="[
                        'text-right text-xs',
                        row.late
                            ? 'text-destructive-ink'
                            : 'text-muted-foreground',
                    ]"
                    >{{ row.dueDay ?? 'No due date' }}</span
                >
            </li>
        </ul>
        <XSimpleTable
            :columns
            :rows
            label="Recent projects"
            class="rounded-none border-0 max-md:hidden [&_td:first-child]:pl-0 [&_td:last-child]:pr-0 [&_th:first-child]:pl-0 [&_th:last-child]:pr-0"
        >
            <template #cell-name="{ row }">
                <span class="flex items-center gap-3">
                    <span
                        class="size-2.5 shrink-0 rounded-[3px]"
                        :style="{ background: row.colour }"
                        aria-hidden="true"
                    />
                    <span class="flex min-w-0 flex-col">
                        <Link
                            :href="show({ project: row.key }).url"
                            class="truncate font-medium hover:underline"
                            >{{ row.name }}</Link
                        >
                        <span
                            class="flex items-center gap-1.5 text-xs text-muted-foreground"
                        >
                            {{ row.key }}
                            <XBadge
                                v-if="row.demo"
                                tone="info"
                                class="px-1.5 py-0 text-[0.6875rem]"
                                >Demo</XBadge
                            >
                        </span>
                    </span>
                </span>
            </template>
            <template #cell-owner="{ row }">
                <span class="flex items-center gap-2">
                    <XAvatar
                        :name="row.owner.name"
                        :src="row.owner.avatar"
                        size="xs"
                        colorful
                        decorative
                    />
                    <span class="truncate">{{
                        row.owner.name.split(' ')[0]
                    }}</span>
                </span>
            </template>
            <template #cell-status="{ row }">
                <XStatusBadge :status="row.status" size="sm" hide-icon />
            </template>
            <template #cell-progress="{ row }">
                <span class="flex items-center gap-2.5">
                    <XProgress
                        :value="row.progress"
                        size="sm"
                        color="var(--foreground)"
                        :label="`${row.name}, done`"
                    />
                    <span class="w-9 font-medium tabular-nums"
                        >{{ row.progress }}%</span
                    >
                </span>
            </template>
            <template #cell-due="{ row }">
                <span
                    :class="[
                        'text-[0.8125rem] whitespace-nowrap',
                        row.late
                            ? 'font-medium text-destructive-ink'
                            : 'text-muted-foreground',
                    ]"
                    >{{ row.dueDay ?? '—' }}</span
                >
            </template>
        </XSimpleTable>
    </div>
</template>
