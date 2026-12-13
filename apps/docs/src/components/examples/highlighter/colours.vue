<script setup lang="ts">
import { XHighlighter } from '@/components/x/highlighter';
</script>

<template>
    <p class="max-w-md text-lg leading-relaxed">
        Your balance is <XHighlighter action="circle" color="var(--success-ink)">$12,400.00</XHighlighter>, with
        <XHighlighter action="underline" color="var(--destructive-ink)" :stroke-width="2">two invoices overdue</XHighlighter> and
        <XHighlighter color="color-mix(in oklab, var(--chart-1) 35%, transparent)">one payment on its way</XHighlighter>.
    </p>
</template>
