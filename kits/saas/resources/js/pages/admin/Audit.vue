<script setup lang="ts">
import { Lock } from '@dunarc/icons';
import { Head, router } from '@inertiajs/vue3';
import { longDate } from '@/components/settings/sections/time';
import { XAvatar } from '@/components/x/avatar';
import { XBadge } from '@/components/x/badge';
import { dayGroup } from '@/components/x/notifications';
import { useXTable, XTable } from '@/components/x/table';
import { audit } from '@/routes/admin';
import type { AdminTable, AuditEntry } from '@/types/admin';

/* The audit log: everything admins did here, newest first, by day. Nobody can edit or delete these entries. */
defineOptions({ layout: { title: 'Audit log' } });

const props = defineProps<{
    entries: AdminTable<AuditEntry>;
    admins: { value: number; label: string }[];
    kinds: { value: string; label: string }[];
    query: Record<string, string>;
}>();

const tones = {
    'signed-in-as': 'primary',
    money: 'success',
    account: 'neutral',
    lock: 'danger',
} as const;

const kindLabel = (kind: AuditEntry['kind']) =>
    props.kinds.find((option) => option.value === kind)?.label ?? kind;

/** "Today", "Yesterday", or the day, for the heading over each day's entries. */
function day(entry: AuditEntry): string {
    const group = dayGroup(entry.at);

    return group === 'Earlier' ? longDate(entry.at) : group;
}

const clock = (iso: string) =>
    new Date(iso).toLocaleTimeString('en-GB', {
        hour: '2-digit',
        minute: '2-digit',
    });

const table = useXTable<AuditEntry>({
    id: 'admin-audit',
    columns: [
        { key: 'at', label: 'Time', width: '5.5rem' },
        { key: 'admin', label: 'Who', width: '12rem' },
        { key: 'text', label: 'What they did', hideable: false },
        { key: 'kind', label: 'Kind', width: '8rem' },
        { key: 'ip', label: 'From', width: '9rem' },
    ],
    search: { placeholder: 'User or team' },
    filters: [
        { key: 'admin', label: 'Who', type: 'select', options: props.admins },
        {
            key: 'kind',
            label: 'Kind of action',
            type: 'select',
            options: props.kinds,
        },
    ],
    groupBy: { by: day },
    mobileKey: 'text',
    pagination: { perPage: 25, style: 'simple' },
    query: props.query,
    onQuery: (query, visit) =>
        router.get(audit().url, query, {
            ...visit,
            only: ['entries', 'query'],
        }),
});
</script>

<template>
    <Head title="Audit log" />

    <div class="mx-auto flex w-full max-w-330 flex-col gap-5 md:px-2 md:py-4">
        <div class="flex flex-wrap items-end gap-4">
            <div class="flex min-w-0 flex-1 flex-col gap-1.5">
                <h1
                    class="text-[1.875rem] leading-tight font-semibold tracking-[-0.03em] md:text-[2rem]"
                >
                    Audit log
                </h1>
                <p class="text-sm text-muted-foreground">
                    Everything admins did here. Nobody can edit or delete these
                    entries.
                </p>
            </div>
            <span
                class="inline-flex items-center gap-1.5 text-[0.8125rem] text-muted-foreground"
            >
                <Lock class="size-3.5" />
                Kept for 2 years
            </span>
        </div>

        <XTable
            :table
            :rows="entries.data"
            :meta="entries.meta"
            title="Audit log"
            item-label="entries"
            filter-chips
            empty-title="Nothing yet"
            empty-description="What admins do here shows up in this log."
        >
            <template #cell-at="{ row }">
                <span
                    class="font-mono text-[0.78125rem] text-muted-foreground"
                    >{{ clock(row.at) }}</span
                >
            </template>
            <template #cell-admin="{ row }">
                <span class="flex min-w-0 items-center gap-2">
                    <XAvatar
                        :name="row.admin"
                        :src="row.avatar"
                        size="xs"
                        colorful
                        decorative
                    />
                    <span class="truncate">{{ row.admin }}</span>
                </span>
            </template>
            <template #cell-text="{ row }">
                <span class="flex flex-col gap-0.5">
                    <span>{{ row.text }}</span>
                    <span
                        v-if="row.reason"
                        class="text-[0.78125rem] text-muted-foreground"
                        >“{{ row.reason }}”</span
                    >
                </span>
            </template>
            <template #cell-kind="{ row }">
                <XBadge :tone="tones[row.kind]">{{
                    kindLabel(row.kind)
                }}</XBadge>
            </template>
            <template #cell-ip="{ row }">
                <span
                    class="font-mono text-[0.78125rem] text-muted-foreground"
                    >{{ row.ip ?? '—' }}</span
                >
            </template>
        </XTable>
    </div>
</template>
