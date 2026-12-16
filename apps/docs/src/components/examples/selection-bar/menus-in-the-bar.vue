<script setup lang="ts">
import { CircleDot, Trash } from '@dunarc/icons';
import { ref } from 'vue';
import { XCheckbox } from '@/components/x/checkbox';
import { XDropdownMenu, XDropdownMenuItem } from '@/components/x/dropdown-menu';
import { XSelectionBar, XSelectionBarAction } from '@/components/x/selection-bar';

const tasks = ref([
    { id: 1, title: 'Call the bank', status: 'To do' },
    { id: 2, title: 'Send the March invoices', status: 'To do' },
    { id: 3, title: 'Renew the domain', status: 'Done' },
]);
const selected = ref<number[]>([1, 2]);

function toggle(id: number) {
    selected.value = selected.value.includes(id) ? selected.value.filter((item) => item !== id) : [...selected.value, id];
}

function setStatus(status: string) {
    tasks.value = tasks.value.map((task) => (selected.value.includes(task.id) ? { ...task, status } : task));
    selected.value = [];
}

function remove() {
    tasks.value = tasks.value.filter((task) => !selected.value.includes(task.id));
    selected.value = [];
}
</script>

<template>
    <div class="w-full max-w-md">
        <ul class="divide-y divide-border rounded-card border border-border">
            <li v-for="task in tasks" :key="task.id" class="flex items-center justify-between gap-3 px-4 py-3 text-sm">
                <XCheckbox :model-value="selected.includes(task.id)" :label="task.title" @update:model-value="toggle(task.id)" />
                <span class="text-muted-foreground">{{ task.status }}</span>
            </li>
        </ul>

        <XSelectionBar :count="selected.length" label="Selected tasks" position="sticky" class="mt-16" @clear="selected = []">
            <XDropdownMenu side="top">
                <template #trigger><XSelectionBarAction :icon="CircleDot">Status</XSelectionBarAction></template>
                <XDropdownMenuItem v-for="status in ['To do', 'In progress', 'Done']" :key="status" @select="setStatus(status)">{{ status }}</XDropdownMenuItem>
            </XDropdownMenu>
            <XSelectionBarAction :icon="Trash" danger @click="remove">Delete</XSelectionBarAction>
        </XSelectionBar>
    </div>
</template>
