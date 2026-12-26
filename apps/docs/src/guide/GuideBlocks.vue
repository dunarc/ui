<script setup lang="ts">
import { computed, type Component } from 'vue';
import { XCode } from '@/components/x/code-block';
import DemoStage from '../components/DemoStage.vue';
import GuideText from './GuideText.vue';
import type { GuideBlock } from './types';

const props = defineProps<{ blocks: GuideBlock[]; /** Live examples, by the id of the heading they belong to. */ examples?: Record<string, Component>; /** The examples can be started again. */ replay?: boolean }>();

/** An example sits above the first code under its heading. */
const exampleAt = computed(() => {
    const places: Record<number, Component> = {};

    props.blocks.forEach((block, index) => {
        const example = block.type === 'heading' && props.examples?.[block.id];

        if (example) {
            places[props.blocks.findIndex((item, position) => position > index && item.type === 'code')] = example;
        }
    });

    return places;
});
</script>

<template>
    <template v-for="(block, index) in blocks" :key="index">
        <DemoStage v-if="exampleAt[index]" small :replay="replay"><component :is="exampleAt[index]" /></DemoStage>
        <h3 v-if="block.type === 'heading' && block.level === 3" :id="block.id" class="mt-3 scroll-mt-6 text-lg font-semibold tracking-tight">{{ block.text }}</h3>
        <h2 v-else-if="block.type === 'heading'" :id="block.id" class="mt-6 scroll-mt-6 text-2xl font-semibold tracking-tight">{{ block.text }}</h2>
        <p v-else-if="block.type === 'text'" class="leading-relaxed text-pretty text-muted-foreground"><GuideText :parts="block.parts" /></p>
        <ul v-else-if="block.type === 'list'" class="flex list-disc flex-col gap-2 ps-5 leading-relaxed text-muted-foreground marker:text-border-strong">
            <li v-for="(item, row) in block.items" :key="row" class="ps-1"><GuideText :parts="item" /></li>
        </ul>
        <XCode v-else-if="block.type === 'code'" :code="block.code" :lang="block.lang" :terminal="block.lang === 'bash'" :collapse="block.code.split('\n').length > 34 ? 26 : undefined" />
        <div v-else class="overflow-clip rounded-[1.25rem] border border-border">
            <table class="w-full table-fixed text-start text-sm">
                <thead class="bg-muted">
                    <tr><th v-for="(cell, column) in block.head" :key="column" scope="col" :class="['px-5 py-3.5 text-start font-normal max-sm:px-3.5', column === 0 && 'w-1/3 max-sm:w-2/5', column === 2 && 'w-1/4 max-sm:pe-1.5']"><GuideText plain :parts="cell" /></th></tr>
                </thead>
                <tbody>
                    <tr v-for="(row, line) in block.rows" :key="line" class="border-t border-border align-top">
                        <td v-for="(cell, column) in row" :key="column" :class="['px-5 py-3.5 leading-relaxed wrap-break-word text-muted-foreground max-sm:px-3.5', column === 2 && 'max-sm:pe-1.5']"><GuideText plain :parts="cell" /></td>
                    </tr>
                </tbody>
            </table>
        </div>
    </template>
</template>
