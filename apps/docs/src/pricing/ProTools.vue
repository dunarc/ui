<script setup lang="ts">
import type { Component } from 'vue';
import BoardPicture from './pictures/BoardPicture.vue';
import DiagramPicture from './pictures/DiagramPicture.vue';
import DocumentPicture from './pictures/DocumentPicture.vue';
import EditorPicture from './pictures/EditorPicture.vue';
import FigmaPicture from './pictures/FigmaPicture.vue';
import IconsPicture from './pictures/IconsPicture.vue';
import ImporterPicture from './pictures/ImporterPicture.vue';
import SchedulerPicture from './pictures/SchedulerPicture.vue';

const tools: { title: string; text: string; picture: Component; class: string }[] = [
    { title: 'Text editor', text: 'Write and format long text, with headings, lists, links and pictures.', picture: EditorPicture, class: 'lg:col-span-7' },
    { title: 'Scheduler', text: 'Plan bookings and events by day, week or month.', picture: SchedulerPicture, class: 'lg:col-span-5' },
    { title: 'Task board', text: 'A full board for a team, with tasks, people and due dates.', picture: BoardPicture, class: 'lg:col-span-5' },
    { title: 'Diagram', text: 'Connect steps on an open canvas to plan a flow or build an automation.', picture: DiagramPicture, class: 'lg:col-span-7' },
    { title: 'Document designer', text: 'Design an invoice or letter once. Your app fills in the names and numbers.', picture: DocumentPicture, class: 'lg:col-span-7' },
    { title: 'Data importer', text: 'Bring in a spreadsheet, match its columns and fix mistakes before saving.', picture: ImporterPicture, class: 'lg:col-span-5' },
    { title: 'A Figma kit', text: 'Every component in Figma, so you can design a screen before you build it.', picture: FigmaPicture, class: 'lg:col-span-5' },
    { title: 'Two-tone and solid icons', text: 'Two more styles for every icon. Line and duotone stay free.', picture: IconsPicture, class: 'lg:col-span-7' },
];
</script>

<template>
    <ul class="grid gap-4 lg:grid-cols-12">
        <li v-for="tool in tools" :key="tool.title" :class="['flex min-w-0 flex-col overflow-hidden rounded-3xl border border-border bg-card', tool.class]">
            <div class="@container [content-visibility:auto] relative isolate h-75 overflow-hidden border-b border-border bg-muted/60 text-[0.8125rem] leading-snug dark:bg-(--stage)" aria-hidden="true"><component :is="tool.picture" /></div>
            <div class="px-6 pt-5.5 pb-6.5">
                <h3 class="text-[1.1875rem] font-semibold tracking-[-0.02em]">{{ tool.title }}</h3>
                <p class="mt-1.25 text-[0.9375rem] text-pretty text-muted-foreground">{{ tool.text }}</p>
            </div>
        </li>
    </ul>
</template>
