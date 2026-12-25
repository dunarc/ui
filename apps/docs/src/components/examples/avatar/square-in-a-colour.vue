<script setup lang="ts">
import { XAvatar } from '@/components/x/avatar';

const projects = [
    { name: 'Brand refresh', key: 'HAL-142', color: '#1F6FCF' },
    { name: 'Mobile app v2', key: 'HAL-139', color: '#00876C' },
    { name: 'Lagos launch', key: 'HAL-137', color: '#C9541A' },
];
</script>

<template>
    <ul class="flex flex-col gap-3">
        <li v-for="project in projects" :key="project.key" class="flex items-center gap-3">
            <XAvatar :name="project.name" shape="square" :color="project.color" decorative />
            <span class="flex flex-col">
                <span class="text-sm font-medium">{{ project.name }}</span>
                <span class="font-mono text-xs text-muted-foreground">{{ project.key }}</span>
            </span>
        </li>
    </ul>
</template>
