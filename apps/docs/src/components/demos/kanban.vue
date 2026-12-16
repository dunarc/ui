<script setup lang="ts">
import { Calendar, Flag, MessageSquare, Paperclip } from '@dunarc/icons';
import { ref } from 'vue';
import { people } from '../media';
import { XAvatar, XAvatarGroup } from '@/components/x/avatar';
import { XBadge } from '@/components/x/badge';
import { XKanban, type XKanbanColumn, type XKanbanMove } from '@/components/x/kanban';

type Person = { name: string; src: string };
type Task = {
    id: string;
    column: string;
    title: string;
    tag: { label: string; tone: 'neutral' | 'primary' | 'success' | 'warning' | 'danger' | 'info' };
    due?: string;
    late?: boolean;
    urgent?: boolean;
    comments?: number;
    files?: number;
    owner: Person;
};

const columns: XKanbanColumn[] = [
    { id: 'todo', label: 'To do', color: 'var(--muted-foreground)' },
    { id: 'doing', label: 'In progress', color: 'var(--primary)', limit: 4 },
    { id: 'review', label: 'In review', color: 'var(--warning)', limit: 3 },
    { id: 'done', label: 'Done', color: 'var(--success)' },
];

const design = { label: 'Design', tone: 'info' } as const;
const bug = { label: 'Bug', tone: 'danger' } as const;
const feature = { label: 'Feature', tone: 'primary' } as const;
const content = { label: 'Content', tone: 'neutral' } as const;

const tasks = ref<Task[]>([
    { id: 'HAL-148', column: 'todo', title: 'Onboarding checklist for new teams', tag: feature, due: 'Jan 9', comments: 2, owner: people.chioma },
    { id: 'HAL-151', column: 'todo', title: 'Write the pricing page FAQ', tag: content, due: 'Jan 12', owner: people.femi },
    { id: 'HAL-153', column: 'todo', title: 'Empty state for the reports page', tag: design, files: 3, owner: people.sara },
    { id: 'HAL-142', column: 'doing', title: 'Brand refresh: new logo across the app', tag: design, due: 'Today', urgent: true, comments: 8, files: 5, owner: people.ada },
    { id: 'HAL-146', column: 'doing', title: 'Invoices list loads slowly past 5,000 rows', tag: bug, due: 'Dec 15', late: true, comments: 4, owner: people.tunde },
    { id: 'HAL-139', column: 'doing', title: 'Mobile app v2: sign in with a magic link', tag: feature, due: 'Jan 4', files: 1, owner: people.kelechi },
    { id: 'HAL-137', column: 'review', title: 'Lagos launch: landing page copy', tag: content, due: 'Dec 20', comments: 11, owner: people.zainab },
    { id: 'HAL-144', column: 'review', title: 'Receipts show the wrong currency symbol', tag: bug, urgent: true, comments: 3, owner: people.nnamdi },
    { id: 'HAL-131', column: 'done', title: 'Pay with bank transfer', tag: feature, comments: 6, files: 2, owner: people.grace },
    { id: 'HAL-128', column: 'done', title: 'Dark mode for the settings pages', tag: design, owner: people.leo },
]);

const team = [people.ada, people.tunde, people.chioma, people.kelechi, people.zainab, people.nnamdi];
const status = ref('Drag a card, or focus one and press Space.');
let next = 154;

function moved({ card, to, index }: XKanbanMove<Task>) {
    const column = columns.find((item) => item.id === to)!;
    status.value = `${card.id} moved to ${column.label}, place ${index + 1}.`;
}

function add(column: XKanbanColumn) {
    const id = `HAL-${next++}`;
    tasks.value = [...tasks.value, { id, column: String(column.id), title: 'Untitled task', tag: content, owner: people.david }];
    status.value = `${id} added to ${column.label}.`;
}
</script>

<template>
    <div class="flex w-full max-w-5xl flex-col gap-4">
        <div class="flex flex-wrap items-center gap-x-4 gap-y-2">
            <div class="min-w-0 flex-1">
                <p class="text-xs text-muted-foreground">Halcyon · Sprint 14</p>
                <p class="text-base font-semibold">Board</p>
            </div>
            <XAvatarGroup :people="team" :max="4" size="sm" />
        </div>

        <XKanban v-model="tasks" :columns="columns" label="Sprint 14" :column-width="236" addable @move="moved" @open="status = `Opened ${$event.id}: ${$event.title}`" @add="add">
            <template #card="{ card }">
                <span class="flex items-center gap-2 text-xs text-muted-foreground">
                    <span class="font-mono">{{ card.id }}</span>
                    <Flag v-if="card.urgent" class="size-3.5 text-destructive-ink" aria-label="Urgent" />
                    <XBadge :tone="card.tag.tone" class="ml-auto">{{ card.tag.label }}</XBadge>
                </span>
                <span :class="['mt-2 block leading-snug font-medium', card.column === 'done' && 'text-muted-foreground']">{{ card.title }}</span>
                <span class="mt-3 flex items-center gap-3 text-xs text-muted-foreground">
                    <span v-if="card.due" :class="['flex items-center gap-1', card.late && 'text-destructive-ink']">
                        <Calendar class="size-3.5" aria-hidden="true" />{{ card.due }}<span v-if="card.late" class="sr-only">, late</span>
                    </span>
                    <span v-if="card.comments" class="flex items-center gap-1">
                        <MessageSquare class="size-3.5" aria-hidden="true" />{{ card.comments }}<span class="sr-only">comments</span>
                    </span>
                    <span v-if="card.files" class="flex items-center gap-1">
                        <Paperclip class="size-3.5" aria-hidden="true" />{{ card.files }}<span class="sr-only">files</span>
                    </span>
                    <XAvatar :name="card.owner.name" :src="card.owner.src" size="xs" class="ml-auto" />
                </span>
            </template>
        </XKanban>

        <p class="text-xs text-muted-foreground">{{ status }}</p>
    </div>
</template>
