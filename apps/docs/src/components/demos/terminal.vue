<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue';
import { XTerminal, type XTerminalLine } from '@/components/x/terminal';

const deploy: XTerminalLine[] = [
    '$ npm run deploy',
    'Building for production',
    { text: '✓ 1,284 modules in 2.1s', tone: 'success' },
    { text: '! logo.png is larger than 500 KB', tone: 'warning' },
    'Uploading 46 files',
    { text: '✓ Live at https://example.com', tone: 'success' },
];

const shown = ref(deploy.length);
let timer: ReturnType<typeof setInterval> | undefined;

function run() {
    clearInterval(timer);
    shown.value = 1;
    timer = setInterval(() => {
        shown.value++;

        if (shown.value >= deploy.length) {
            clearInterval(timer);
        }
    }, 600);
}

onBeforeUnmount(() => clearInterval(timer));
</script>

<template>
    <XTerminal
        title="Deploy"
        :lines="deploy.slice(0, shown)"
        :running="shown < deploy.length"
        :exit-code="shown < deploy.length ? undefined : 0"
        :duration="14"
        rerunnable
        class="h-72 w-full max-w-xl"
        @rerun="run"
    />
</template>
