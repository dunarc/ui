<script setup lang="ts">
import FlowLines from './FlowLines.vue';

const sides = [
    { title: 'Your file', columns: ['Mail', 'Full name', 'Joined on', 'Town'] },
    { title: 'Your app', columns: ['Name', 'Email', 'Date, 2 to fix', 'City'] },
];
const lines = [{ path: 'M150 82C205 82 195 138 250 138' }, { path: 'M150 138C205 138 195 82 250 82' }, { path: 'M150 194H250', class: 'text-warning-ink' }, { path: 'M150 250H250' }];
</script>

<template>
    <FlowLines :lines="lines" />
    <div class="absolute inset-x-6.5 top-7.5 flex justify-between max-md:inset-x-4.5">
        <div v-for="side in sides" :key="side.title" class="grid w-[37%] gap-3 max-md:w-[39%]">
            <p class="h-4.5 font-medium text-muted-foreground">{{ side.title }}</p>
            <!-- The third column still needs a person to look at it. -->
            <p v-for="(column, index) in side.columns" :key="column" :class="['flex h-11 items-center rounded-lg border bg-card px-3 whitespace-nowrap', index === 2 ? 'border-warning-ink text-warning-ink' : 'border-border']">{{ column }}</p>
        </div>
    </div>
</template>
