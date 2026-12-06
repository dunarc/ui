<script setup lang="ts">
import { ChevronDown, ChevronRight } from '@lucide/vue';
import { computed } from 'vue';
import type { Component, HTMLAttributes } from 'vue';
import { XDropdownMenu, XDropdownMenuRadio } from '@/components/x/dropdown-menu';
import { XKpiTile, type XKpiTrendValue } from '@/components/x/kpi-tile';
import { cn } from '@/components/x/lib/utils';
import { XLink } from '@/components/x/link';
import { XMoney, type XMoneyValue } from '@/components/x/money';

const period = defineModel<string>('period', { required: true });

const props = withDefaults(
    defineProps<{
        /** Money from the backend, or any text or number. */
        value: XMoneyValue | string | number | null;
        /** Each label reads as the tile's title, such as "Sales this month". */
        periods: { value: string; label: string }[];
        hint?: string;
        trend?: XKpiTrendValue;
        icon?: Component;
        /** Makes the whole tile a link. */
        href?: string;
        linkLabel?: string;
        loading?: boolean;
        variant?: 'default' | 'hero';
        class?: HTMLAttributes['class'];
    }>(),
    { linkLabel: 'View details', variant: 'default' },
);

const title = computed(() => props.periods.find((option) => option.value === period.value)?.label ?? 'Choose a period');
const focusRing = 'rounded-sm outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current';
</script>

<template>
    <XKpiTile :hint="hint" :trend="trend" :icon="icon" :variant="variant" :loading="loading" :class="cn('x-kpi-period-tile', href && variant === 'default' && 'transition-colors hover:border-border-strong', props.class)">
        <template #label>
            <XDropdownMenu align="start">
                <template #trigger>
                    <!-- Above the link that covers the tile. -->
                    <button type="button" :disabled="loading" :class="cn('relative z-1 -my-1 flex max-w-full items-center gap-1 py-1 text-left', focusRing)">
                        <span class="truncate">{{ title }}</span><span class="sr-only">, change period</span>
                        <ChevronDown class="size-4 shrink-0" :stroke-width="1.5" />
                    </button>
                </template>
                <XDropdownMenuRadio v-model="period" :options="periods" label="Period" />
            </XDropdownMenu>
        </template>
        <template #value><XMoney v-if="typeof value === 'object'" :value="value" /><template v-else>{{ value }}</template></template>
        <template v-if="href" #footer>
            <XLink :href="href" :class="cn('flex w-fit items-center gap-1 text-xs font-medium after:absolute after:inset-0 after:rounded-card', focusRing)">{{ linkLabel }}<span class="sr-only">: {{ title }}</span><ChevronRight class="size-3.5" :stroke-width="1.5" aria-hidden="true" /></XLink>
        </template>
    </XKpiTile>
</template>
