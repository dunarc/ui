<script setup lang="ts">
import { Check } from '@dunarc/icons';
import { ref } from 'vue';
import { XClickEffect } from '@/components/x/click-effect';

const tasks = ref([
    { id: 1, title: 'Add your logo', done: true },
    { id: 2, title: 'Connect your bank', done: false },
    { id: 3, title: 'Invite your team', done: false },
]);
</script>

<template>
    <ul class="w-full max-w-sm divide-y divide-border overflow-hidden rounded-card border border-border">
        <XClickEffect v-for="task in tasks" :key="task.id" as="li" color="var(--success-ink)" :size="72" class="overflow-hidden">
            <button
                type="button"
                :aria-pressed="task.done"
                class="flex w-full items-center gap-3 px-4 py-3 text-start text-sm hover:bg-muted/50 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
                @click="task.done = !task.done"
            >
                <span :class="['flex size-5 shrink-0 items-center justify-center rounded-full border', task.done ? 'border-success-ink bg-success-ink text-background' : 'border-border-strong']">
                    <Check v-if="task.done" class="size-3" />
                </span>
                <span :class="task.done && 'text-muted-foreground line-through'">{{ task.title }}</span>
            </button>
        </XClickEffect>
    </ul>
</template>
