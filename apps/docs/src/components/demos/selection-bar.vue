<script setup lang="ts">
import { Archive, CircleDot, Trash, User } from '@dunarc/icons';
import { computed, ref } from 'vue';
import { people } from '../media';
import { XAvatar } from '@/components/x/avatar';
import { XBadge } from '@/components/x/badge';
import { XCheckbox } from '@/components/x/checkbox';
import { XDropdownMenu, XDropdownMenuItem, XDropdownMenuLabel } from '@/components/x/dropdown-menu';
import { XSelectionBar, XSelectionBarAction } from '@/components/x/selection-bar';

type Status = 'On track' | 'At risk' | 'Planned' | 'Done';
type Person = { name: string; src: string };
type Project = { key: string; name: string; area: string; status: Status; owner: Person; due: string };

const tones = { 'On track': 'success', 'At risk': 'warning', Planned: 'info', Done: 'neutral' } as const;
const owners = [people.ada, people.tunde, people.chioma, people.kelechi];

const projects = ref<Project[]>([
    { key: 'HAL-142', name: 'Brand refresh', area: 'Design', status: 'On track', owner: people.ada, due: 'Dec 19' },
    { key: 'HAL-139', name: 'Mobile app v2', area: 'Product', status: 'At risk', owner: people.kelechi, due: 'Dec 22' },
    { key: 'HAL-137', name: 'Lagos launch', area: 'Marketing', status: 'At risk', owner: people.zainab, due: 'Dec 15' },
    { key: 'HAL-128', name: 'Help centre', area: 'Support', status: 'On track', owner: people.tunde, due: 'Jan 9' },
    { key: 'HAL-126', name: 'Partner portal', area: 'Product', status: 'Planned', owner: people.chioma, due: 'Feb 2' },
    { key: 'HAL-118', name: 'Q1 hiring plan', area: 'People', status: 'At risk', owner: people.grace, due: 'Jan 6' },
]);

const selected = ref<string[]>(['HAL-139', 'HAL-118']);
const note = ref('Tick a few projects, then use the bar.');

const all = computed({
    get: () => (selected.value.length === 0 ? false : selected.value.length === projects.value.length ? true : 'indeterminate'),
    set: (checked) => (selected.value = checked === true ? projects.value.map((project) => project.key) : []),
});

function toggle(key: string) {
    selected.value = selected.value.includes(key) ? selected.value.filter((item) => item !== key) : [...selected.value, key];
}

function change(what: string, update: (project: Project) => Project) {
    projects.value = projects.value.map((project) => (selected.value.includes(project.key) ? update(project) : project));
    note.value = `${what} for ${selected.value.length} ${selected.value.length === 1 ? 'project' : 'projects'}.`;
    selected.value = [];
}

function remove(what: string) {
    note.value = `${what} ${selected.value.length} ${selected.value.length === 1 ? 'project' : 'projects'}.`;
    projects.value = projects.value.filter((project) => !selected.value.includes(project.key));
    selected.value = [];
}
</script>

<template>
    <div class="w-full max-w-3xl">
        <div class="overflow-hidden rounded-card border border-border bg-card">
            <div class="flex items-center gap-3 border-b border-border px-4 py-3 text-xs text-muted-foreground">
                <XCheckbox v-model="all" aria-label="Select all projects" />
                <span class="flex-1">Project</span>
                <span class="hidden w-24 sm:block">Status</span>
                <span class="hidden w-36 md:block">Owner</span>
                <span class="w-14 text-right">Due</span>
            </div>
            <ul>
                <li
                    v-for="project in projects"
                    :key="project.key"
                    :class="['flex items-center gap-3 border-b border-border px-4 py-3 text-sm last:border-b-0 transition-colors', selected.includes(project.key) && 'bg-primary/5']"
                >
                    <XCheckbox :model-value="selected.includes(project.key)" :aria-label="`Select ${project.name}`" @update:model-value="toggle(project.key)" />
                    <span class="flex min-w-0 flex-1 flex-col">
                        <span class="truncate font-medium">{{ project.name }}</span>
                        <span class="font-mono text-xs text-muted-foreground">{{ project.key }} · {{ project.area }}</span>
                    </span>
                    <span class="hidden w-24 sm:block"><XBadge :tone="tones[project.status]">{{ project.status }}</XBadge></span>
                    <span class="hidden w-36 items-center gap-2 md:flex">
                        <XAvatar :name="project.owner.name" :src="project.owner.src" size="xs" decorative />
                        <span class="truncate">{{ project.owner.name }}</span>
                    </span>
                    <span class="w-14 text-right font-mono text-xs">{{ project.due }}</span>
                </li>
            </ul>
        </div>
        <p class="mt-3 text-xs text-muted-foreground">{{ note }}</p>

        <XSelectionBar :count="selected.length" label="Selected projects" position="sticky" class="mt-16" @clear="selected = []">
            <XDropdownMenu side="top" align="start">
                <template #trigger><XSelectionBarAction :icon="CircleDot">Status</XSelectionBarAction></template>
                <XDropdownMenuLabel>Set the status</XDropdownMenuLabel>
                <XDropdownMenuItem v-for="status in Object.keys(tones) as Status[]" :key="status" @select="change(`Status set to ${status}`, (project) => ({ ...project, status }))">
                    {{ status }}
                </XDropdownMenuItem>
            </XDropdownMenu>
            <XDropdownMenu side="top" align="start">
                <template #trigger><XSelectionBarAction :icon="User">Owner</XSelectionBarAction></template>
                <XDropdownMenuLabel>Hand over to</XDropdownMenuLabel>
                <XDropdownMenuItem v-for="owner in owners" :key="owner.name" @select="change(`Owner set to ${owner.name}`, (project) => ({ ...project, owner }))">
                    <XAvatar :name="owner.name" :src="owner.src" size="xs" decorative />{{ owner.name }}
                </XDropdownMenuItem>
            </XDropdownMenu>
            <XSelectionBarAction :icon="Archive" @click="remove('Archived')">Archive</XSelectionBarAction>
            <XSelectionBarAction :icon="Trash" danger @click="remove('Deleted')">Delete</XSelectionBarAction>
        </XSelectionBar>
    </div>
</template>
