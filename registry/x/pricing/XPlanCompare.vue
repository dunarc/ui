<script setup lang="ts">
import type { HTMLAttributes } from 'vue';
import { cn } from '@/components/x/lib/utils';
import XIcon from '@/components/x/lib/XIcon.vue';
import { planCompareDefaults } from './price';
import type { XPlan, XPlanCompareGroup } from './types';

const props = withDefaults(
    defineProps<{
        /** The columns, in order. Only `id` and `name` are used. */
        plans: Pick<XPlan, 'id' | 'name'>[];
        groups: XPlanCompareGroup[];
        /** A plan's id, to tint its column, such as the current plan. */
        highlight?: string | null;
        /** Names the table for screen readers. */
        label?: string;
        /** The heading of the first column. */
        featureText?: string;
        includedText?: string;
        excludedText?: string;
        class?: HTMLAttributes['class'];
    }>(),
    { highlight: null, label: 'Compare plans', featureText: 'Feature', includedText: 'Included', excludedText: 'Not included', ...planCompareDefaults },
);

const tint = (planId: string) => planId === props.highlight && 'bg-primary/[0.04]';
</script>

<template>
    <!-- On a phone the table scrolls sideways, with the feature names kept in view. -->
    <div
        tabindex="0"
        role="region"
        :aria-label="label"
        :class="cn('x-plan-compare @container relative w-full min-w-0 overflow-x-auto rounded-2xl border border-border bg-card focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring', props.class)"
    >
        <table class="w-full border-separate border-spacing-0 text-sm" :style="{ minWidth: `${9 + plans.length * 8}rem` }">
            <caption class="sr-only">{{ label }}</caption>
            <thead>
                <tr>
                    <th scope="col" class="sticky start-0 z-1 w-36 border-b border-border bg-card px-5 py-3 text-start text-xs font-medium text-muted-foreground @max-xl:border-e @xl:w-2/5">{{ featureText }}</th>
                    <th v-for="plan in plans" :key="plan.id" scope="col" :class="cn('border-b border-border px-4 py-3 text-start text-xs font-medium', plan.id === highlight ? 'text-primary-ink' : 'text-muted-foreground', tint(plan.id))">
                        {{ plan.name }}
                    </th>
                </tr>
            </thead>
            <tbody v-for="(group, groupIndex) in groups" :key="group.label ?? groupIndex">
                <tr v-if="group.label">
                    <th scope="rowgroup" :colspan="plans.length + 1" :class="cn('px-5 pt-5 pb-2 text-start text-xs font-semibold text-foreground', groupIndex > 0 && 'border-t border-border')">
                        <span class="sticky start-5">{{ group.label }}</span>
                    </th>
                </tr>
                <tr v-for="(row, rowIndex) in group.rows" :key="row.label">
                    <th
                        scope="row"
                        :class="cn('sticky start-0 z-1 bg-card px-5 py-3 text-start font-normal @max-xl:border-e @max-xl:border-e-border', (rowIndex > 0 || (!group.label && groupIndex > 0)) && 'border-t border-border')"
                    >
                        {{ row.label }}
                        <span v-if="row.hint" class="block text-xs text-muted-foreground">{{ row.hint }}</span>
                    </th>
                    <td v-for="plan in plans" :key="plan.id" :class="cn('px-4 py-3 align-middle tabular-nums', (rowIndex > 0 || (!group.label && groupIndex > 0)) && 'border-t border-border', tint(plan.id))">
                        <template v-if="row.values[plan.id] === true">
                            <XIcon name="check" :stroke-extra="0.25" class="size-4 text-primary-ink" />
                            <span class="sr-only">{{ includedText }}</span>
                        </template>
                        <template v-else-if="row.values[plan.id] === false || row.values[plan.id] === null || row.values[plan.id] === undefined">
                            <XIcon name="minus" class="size-4 text-border-strong" />
                            <span class="sr-only">{{ excludedText }}</span>
                        </template>
                        <template v-else>{{ row.values[plan.id] }}</template>
                    </td>
                </tr>
            </tbody>
        </table>
    </div>
</template>
