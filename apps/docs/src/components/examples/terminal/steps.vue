<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import { XTerminal, type XTerminalStep } from '@/components/x/terminal';

// Each step runs for a moment, then the next one starts.
const plan = [
    { title: 'Install packages', seconds: 12, lines: ['added 412 packages in 11s'] },
    { title: 'Check code style', seconds: 4, lines: [{ text: '✓ 186 files look right', tone: 'success' as const }] },
    { title: 'Build', seconds: 8, lines: ['Compiling 1,284 modules', 'Creating share images'] },
    { title: 'Deploy', seconds: 6, lines: ['Uploading 46 files', { text: '✓ Live at https://example.com', tone: 'success' as const }] },
];

const current = ref(2);
const running = computed(() => current.value < plan.length);
let timer: ReturnType<typeof setInterval> | undefined;

const steps = computed<XTerminalStep[]>(() =>
    plan.map((step, index) => ({
        title: step.title,
        status: index < current.value ? 'done' : index === current.value ? 'running' : 'waiting',
        duration: index < current.value ? step.seconds : undefined,
        lines: index < current.value ? step.lines : index === current.value ? step.lines.slice(0, -1) : [],
    })),
);

function build() {
    clearInterval(timer);
    current.value = 0;
    timer = setInterval(() => {
        current.value++;

        if (current.value >= plan.length) {
            clearInterval(timer);
        }
    }, 1400);
}

onMounted(build);
onBeforeUnmount(() => clearInterval(timer));
</script>

<template>
    <div class="w-full max-w-md">
        <XTerminal title="Build 218" :steps="steps" :running="running" rerunnable @rerun="build" />
    </div>
</template>
