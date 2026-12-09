<script setup lang="ts">
import { XTerminal, type XTerminalLine } from '@/components/x/terminal';

const lines: XTerminalLine[] = [
    '$ php artisan test',
    { text: '✓ it creates an invoice', tone: 'success' },
    { text: '✗ it sends a reminder', tone: 'error' },
    'Expected 3 emails, got 2.',
    { text: '1 failed, 1 passed', tone: 'strong' },
];
</script>

<template>
    <div class="w-full max-w-md">
        <XTerminal title="Tests" :lines="lines" :exit-code="1" />
    </div>
</template>
