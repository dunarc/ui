<script setup lang="ts">
import { XTerminal } from '@/components/x/terminal';

// What php artisan migrate prints, colour codes and all.
const output = [
    '',
    '  \x1b[44;37m INFO \x1b[39;49m Running migrations.',
    '',
    '  2026_12_01_create_invoices_table \x1b[90m.....\x1b[39m \x1b[2m12.4ms\x1b[22m \x1b[32;1mDONE\x1b[39;22m',
    '  2026_12_03_add_due_date_to_invoices \x1b[90m..\x1b[39m \x1b[2m4.1ms\x1b[22m \x1b[32;1mDONE\x1b[39;22m',
    '',
].join('\n');
</script>

<template>
    <div class="w-full max-w-xl">
        <XTerminal title="Migrations" :lines="['$ php artisan migrate']" :output="output" :exit-code="0" />
    </div>
</template>
