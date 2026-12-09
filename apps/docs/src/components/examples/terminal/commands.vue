<script setup lang="ts">
import { ref } from 'vue';
import { XTerminal, type XTerminalLine } from '@/components/x/terminal';

const lines = ref<XTerminalLine[]>(['Type help to see the commands.']);

const answers: Record<string, XTerminalLine> = {
    help: 'help, status, clear',
    status: { text: '✓ All services are running', tone: 'success' },
};

function run(command: string) {
    if (command === 'clear') {
        lines.value = [];
    } else {
        lines.value.push(answers[command] ?? { text: `${command}: command not found`, tone: 'error' });
    }
}
</script>

<template>
    <XTerminal v-model:lines="lines" title="Console" interactive clearable class="h-64" @command="run" />
</template>
