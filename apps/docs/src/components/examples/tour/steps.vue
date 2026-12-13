<script setup lang="ts">
import { useTemplateRef } from 'vue';
import { XButton } from '@/components/x/button';
import { XInput } from '@/components/x/input';
import { useXTour, XTour, type XTourStep } from '@/components/x/tour';

const search = useTemplateRef<{ $el: HTMLElement }>('search');

const steps: XTourStep[] = [
    { target: '#books-new', title: 'Create an invoice', text: 'Start here when a customer owes you.' },
    { target: () => search.value?.$el, title: 'Find anything', text: 'Invoices, people and settings.', placement: 'bottom' },
    { target: '#books-export', title: 'Export', text: 'A spreadsheet of this month, for your accountant.' },
];

const { start } = useXTour();
</script>

<template>
    <div class="flex w-full max-w-md flex-col gap-4 rounded-card border border-border bg-card p-4">
        <div class="flex flex-wrap items-center gap-2">
            <XButton id="books-new" size="sm">New invoice</XButton>
            <XInput ref="search" placeholder="Search" aria-label="Search" class="min-w-0 flex-1" />
            <XButton id="books-export" size="sm" severity="secondary">Export</XButton>
        </div>
        <XButton severity="secondary" size="sm" class="self-start" @click="start('books')">Start this tour</XButton>
    </div>
    <XTour id="books" :steps="steps" />
</template>
