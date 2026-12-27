<script setup lang="ts">
const blue = 'bg-info-ink';
const green = 'bg-success-ink';
const amber = 'bg-warning-ink';
const violet = 'bg-violet-700 dark:bg-violet-300';

const columns: { name: string; tasks: { name: string; colour: string; moving?: boolean }[] }[] = [
    { name: 'To do', tasks: [{ name: 'Write the guide', colour: blue }, { name: 'Order labels', colour: amber }, { name: 'Call the printer', colour: green }] },
    { name: 'Doing', tasks: [{ name: 'New logo', colour: violet }, { name: 'Price list', colour: green }, { name: 'Shop photos', colour: blue }] },
    { name: 'Done', tasks: [{ name: 'Book the hall', colour: green }, { name: 'Send invites', colour: blue, moving: true }, { name: 'Pick a date', colour: amber }] },
];
</script>

<template>
    <div class="absolute inset-x-5.5 top-7 bottom-0 grid grid-cols-3 gap-2.5 max-md:inset-x-3 max-md:gap-1.75">
        <div v-for="column in columns" :key="column.name" class="grid content-start gap-2 rounded-t-lg border border-b-0 border-border px-2 py-2.5">
            <p class="px-1 font-medium text-muted-foreground">{{ column.name }}</p>
            <div v-for="task in column.tasks" :key="task.name" :class="['grid gap-1.75 rounded-md border bg-card px-2.5 py-2.25', task.moving ? 'moving relative z-1 -rotate-4 border-(--glow)' : 'border-border']">
                <span :class="['h-1.5 w-6.5 rounded-full', task.colour]" />{{ task.name }}
            </div>
        </div>
    </div>
</template>

<style scoped>
.moving {
    animation: moving 5s ease-in-out infinite alternate;
}

@keyframes moving {
    to {
        translate: -14px 10px;
    }
}
</style>
