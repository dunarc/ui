<script setup lang="ts">
import { CalendarClock, CircleDot, Layers, User } from '@dunarc/icons';
import { computed, ref } from 'vue';
import { people } from '../media';
import { XAvatar } from '@/components/x/avatar';
import { XBadge } from '@/components/x/badge';
import { XFilterChips, type XFilter, type XFilterValues } from '@/components/x/filter-chips';
import { XInput } from '@/components/x/input';
import XIcon from '@/components/x/lib/XIcon.vue';

type Status = 'On track' | 'At risk' | 'Planned' | 'Done';
type Project = { key: string; name: string; area: string; status: Status; owner: { name: string; src: string }; updated: string };

const tones = { 'On track': 'success', 'At risk': 'warning', Planned: 'info', Done: 'neutral' } as const;

/** Days before today, so "Last 7 days" always finds something. */
function daysAgo(days: number): string {
    const day = new Date();
    day.setDate(day.getDate() - days);

    return `${day.getFullYear()}-${String(day.getMonth() + 1).padStart(2, '0')}-${String(day.getDate()).padStart(2, '0')}`;
}

const projects: Project[] = [
    { key: 'HAL-142', name: 'Brand refresh', area: 'Design', status: 'On track', owner: people.ada, updated: daysAgo(1) },
    { key: 'HAL-139', name: 'Mobile app v2', area: 'Product', status: 'At risk', owner: people.kelechi, updated: daysAgo(2) },
    { key: 'HAL-137', name: 'Lagos launch', area: 'Marketing', status: 'At risk', owner: people.zainab, updated: daysAgo(4) },
    { key: 'HAL-128', name: 'Help centre', area: 'Support', status: 'On track', owner: people.tunde, updated: daysAgo(9) },
    { key: 'HAL-126', name: 'Partner portal', area: 'Product', status: 'Planned', owner: people.chioma, updated: daysAgo(12) },
    { key: 'HAL-121', name: 'Abuja branch fit-out', area: 'Operations', status: 'On track', owner: people.kelechi, updated: daysAgo(20) },
    { key: 'HAL-118', name: 'Q1 hiring plan', area: 'People', status: 'At risk', owner: people.grace, updated: daysAgo(26) },
    { key: 'HAL-108', name: 'Onboarding emails', area: 'Marketing', status: 'On track', owner: people.ada, updated: daysAgo(40) },
    { key: 'HAL-131', name: 'Pricing study', area: 'Product', status: 'Done', owner: people.tunde, updated: daysAgo(55) },
];

const count = (match: (project: Project) => boolean) => projects.filter(match).length;
const owners = [...new Map(projects.map((project) => [project.owner.name, project.owner])).values()];

const filters: XFilter[] = [
    {
        key: 'status',
        label: 'Status',
        icon: CircleDot,
        type: 'multiselect',
        options: [
            { value: 'Planned', label: 'Planned', color: 'var(--info)' },
            { value: 'On track', label: 'On track', color: 'var(--success)' },
            { value: 'At risk', label: 'At risk', color: 'var(--warning)' },
            { value: 'Done', label: 'Done', color: 'var(--muted-foreground)' },
        ].map((option) => ({ ...option, count: count((project) => project.status === option.value) })),
    },
    { key: 'owner', label: 'Owner', icon: User, type: 'multiselect', options: owners.map((owner) => ({ value: owner.name, label: owner.name, count: count((project) => project.owner === owner) })) },
    { key: 'area', label: 'Area', icon: Layers, type: 'select', options: [...new Set(projects.map((project) => project.area))].sort().map((area) => ({ value: area, label: area })) },
    { key: 'updated', label: 'Updated', icon: CalendarClock, type: 'date' },
];

const values = ref<XFilterValues>({ status: ['On track', 'At risk'] });
const search = ref('');

const shown = computed(() =>
    projects.filter((project) => {
        const { status, owner, area, updated } = values.value;
        if (Array.isArray(status) && status.length && !status.includes(project.status)) return false;
        if (Array.isArray(owner) && owner.length && !owner.includes(project.owner.name)) return false;
        if (area && area !== project.area) return false;
        if (updated && typeof updated === 'object' && 'start' in updated && (project.updated < updated.start || project.updated > updated.end)) return false;

        return project.name.toLowerCase().includes(search.value.trim().toLowerCase());
    }),
);

const ago = (day: string) => {
    const days = Math.round((Date.parse(daysAgo(0)) - Date.parse(day)) / 86_400_000);

    return days === 1 ? 'Yesterday' : `${days} days ago`;
};
</script>

<template>
    <div class="w-full max-w-3xl">
        <div class="mb-3 flex flex-wrap items-center gap-2">
            <XInput v-model="search" type="search" aria-label="Search projects" placeholder="Search projects" class="h-9 min-h-9 w-full sm:w-56">
                <template #leading><XIcon name="search" /></template>
            </XInput>
            <XFilterChips v-model="values" :filters="filters" />
        </div>

        <div class="overflow-hidden rounded-card border border-border bg-card">
            <ul class="divide-y divide-border">
                <li v-for="project in shown" :key="project.key" class="flex items-center gap-3 px-4 py-3 text-sm">
                    <span class="min-w-0 flex-1">
                        <span class="block truncate font-medium">{{ project.name }}</span>
                        <span class="block font-mono text-xs text-muted-foreground">{{ project.key }} · {{ project.area }}</span>
                    </span>
                    <XBadge :tone="tones[project.status]" class="hidden sm:inline-flex">{{ project.status }}</XBadge>
                    <XAvatar :src="project.owner.src" :name="project.owner.name" size="sm" class="hidden md:inline-flex" />
                    <span class="w-24 text-right text-xs text-muted-foreground">{{ ago(project.updated) }}</span>
                </li>
            </ul>
            <p v-if="shown.length === 0" class="px-4 py-10 text-center text-sm text-muted-foreground">No projects match these filters.</p>
            <p class="border-t border-border px-4 py-2.5 text-xs text-muted-foreground" role="status">{{ shown.length }} of {{ projects.length }} projects</p>
        </div>
    </div>
</template>
