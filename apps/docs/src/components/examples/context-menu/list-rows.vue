<script setup lang="ts">
import { ref } from 'vue';
import { XContextMenu } from '@/components/x/context-menu';
import { XDropdownMenuItem, XDropdownMenuSeparator } from '@/components/x/dropdown-menu';

const people = [
    { name: 'Ada Lovelace', role: 'Admin' },
    { name: 'Alan Turing', role: 'Member' },
    { name: 'Grace Hopper', role: 'Guest' },
];
const result = ref('Right-click a person');
</script>

<template>
    <div class="flex w-full max-w-xs flex-col gap-4">
        <ul class="divide-y divide-border rounded-lg border border-border bg-card text-sm">
            <XContextMenu v-for="person in people" :key="person.name">
                <template #trigger>
                    <li class="flex justify-between px-4 py-3 data-[state=open]:bg-muted">
                        {{ person.name }}<span class="text-muted-foreground">{{ person.role }}</span>
                    </li>
                </template>
                <XDropdownMenuItem @select="result = `Message to ${person.name}`">Send message</XDropdownMenuItem>
                <XDropdownMenuItem @select="result = `Role of ${person.name}`">Change role</XDropdownMenuItem>
                <XDropdownMenuSeparator />
                <XDropdownMenuItem danger @select="result = `Remove ${person.name}`">Remove</XDropdownMenuItem>
            </XContextMenu>
        </ul>
        <p role="status" class="text-center text-sm text-muted-foreground">{{ result }}</p>
    </div>
</template>
