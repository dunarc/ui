<script setup lang="ts">
import { PopoverContent, PopoverPortal, PopoverRoot, PopoverTrigger } from 'reka-ui';
import { computed } from 'vue';
import { focusClass, menuClass } from '@/components/x/lib/control';
import { cn } from '@/components/x/lib/utils';
import XIcon from '@/components/x/lib/XIcon.vue';
import { xFilterChip, xFilterChipLine, xFilterChipPart } from './classes';
import type { XFilter, XFilterValue } from './types';
import { chosenOptions, isSet, operatorText, valueText } from './values';
import XFilterMenu from './XFilterMenu.vue';

const open = defineModel<boolean>('open', { default: false });

const props = defineProps<{ filter: XFilter; value: XFilterValue | undefined; searchFrom: number }>();

const emit = defineEmits<{
    change: [value: XFilterValue];
    remove: [];
    /** The menu closed, and where focus would have gone back is up to the list. */
    closed: [event: Event];
}>();

const operator = computed(() => operatorText(props.filter, props.value));
const text = computed(() => valueText(props.filter, props.value));
/** Colour dots for the chosen options, overlapping, three at most. */
const dots = computed(() =>
    chosenOptions(props.filter, props.value)
        .map((option) => (props.filter.type === 'swatch' ? String(option.value) : option.color))
        .filter(Boolean)
        .slice(0, 3),
);
</script>

<template>
    <span role="group" :aria-label="`${filter.label} filter`" :class="cn('x-filter-chip', xFilterChip)">
        <span :class="cn(xFilterChipPart, 'gap-1.5 text-muted-foreground')">
            <XIcon v-if="filter.icon" :icon="filter.icon" class="size-4 shrink-0" />
            {{ filter.label }}
        </span>
        <span v-if="isSet(value)" :class="cn(xFilterChipPart, xFilterChipLine, 'text-muted-foreground')">{{ operator }}</span>
        <PopoverRoot v-model:open="open">
            <PopoverTrigger as-child>
                <button
                    type="button"
                    :aria-label="isSet(value) ? `${filter.label} ${operator} ${text}. Change` : `Choose ${filter.label.toLowerCase()}`"
                    :class="cn(xFilterChipPart, xFilterChipLine, 'x-press min-w-0 shrink gap-1.5 font-medium hover:bg-primary/10', focusClass, 'focus-visible:-outline-offset-2')"
                >
                    <span v-if="dots.length" class="flex shrink-0 -space-x-1" aria-hidden="true">
                        <span v-for="dot in dots" :key="dot" class="size-2 rounded-full ring-2 ring-(--x-filter-chip-bg)" :style="{ backgroundColor: dot }" />
                    </span>
                    <span v-if="isSet(value)" class="truncate">{{ text }}</span>
                    <span v-else class="font-normal text-muted-foreground">Choose…</span>
                </button>
            </PopoverTrigger>
            <PopoverPortal>
                <PopoverContent
                    align="start"
                    :side-offset="6"
                    :collision-padding="8"
                    :aria-label="filter.label"
                    :class="cn('x-filter-menu', menuClass, 'max-h-[calc(100dvh-1rem)] overflow-y-auto', filter.type === 'date' ? 'w-auto min-w-56' : 'w-64')"
                    @close-auto-focus="emit('closed', $event)"
                >
                    <XFilterMenu :filter="filter" :value="value" :search-from="searchFrom" @change="emit('change', $event)" @done="open = false" />
                </PopoverContent>
            </PopoverPortal>
        </PopoverRoot>
        <button
            type="button"
            :aria-label="`Remove the ${filter.label.toLowerCase()} filter`"
            :class="cn(xFilterChipPart, xFilterChipLine, 'x-press w-8 justify-center px-0 text-muted-foreground hover:bg-primary/10 hover:text-foreground', focusClass, 'focus-visible:-outline-offset-2')"
            @click="emit('remove')"
        >
            <XIcon name="close" class="size-3.5" />
        </button>
    </span>
</template>
