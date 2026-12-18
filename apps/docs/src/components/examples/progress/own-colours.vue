<script setup lang="ts">
import { XProgress } from '@/components/x/progress';

const projects = [
    { name: 'Brand refresh', count: 18, color: '#257de0' },
    { name: 'Mobile app v2', count: 13, color: '#00a888' },
    { name: 'Lagos launch', count: 7, color: '#e0662b' },
];
</script>

<template>
    <ul class="flex w-full max-w-xs flex-col gap-3.5">
        <li v-for="project in projects" :key="project.name" class="flex flex-col gap-1.5">
            <span class="flex items-center gap-2 text-sm">
                <span class="flex-1">{{ project.name }}</span>
                <span class="font-mono text-xs text-muted-foreground">{{ project.count }}</span>
            </span>
            <XProgress :value="project.count" :max="18" :color="project.color" size="sm" :label="`${project.name}, ${project.count} lines`" />
        </li>
    </ul>
</template>
