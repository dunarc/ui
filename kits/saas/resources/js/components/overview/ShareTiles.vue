<script setup lang="ts">
import { CircleCheck, Clock, Folder, Timer } from '@dunarc/icons';
// @kit teams
import { Users } from '@dunarc/icons';
// @end
import type { Component } from 'vue';
import { XProgress } from '@/components/x/progress';
import type { OverviewFigure } from '@/types/overview';

/* The four tiles, each with a bar that shows its share. The first one is dark in light mode, and light in dark mode. */
const props = defineProps<{
    figures: OverviewFigure[];
    /** Before the first project: outlines only. */
    empty?: boolean;
}>();

const icons: Partial<Record<OverviewFigure['key'], Component>> = {
    active: Folder,
    due: Clock,
    completed: CircleCheck,
    onTime: Timer,
};
// @kit teams
icons.members = Users;
// @end

const tones: Record<OverviewFigure['tone'], string> = {
    up: 'bg-success/12 text-success-ink',
    down: 'bg-destructive/10 text-destructive-ink',
    warn: 'bg-warning/15 text-warning-ink',
    flat: 'bg-muted text-muted-foreground',
};

const looks = {
    empty: {
        tile: 'border-dashed border-border-strong',
        icon: 'bg-card',
        bar: 'bg-border',
    },
    first: {
        tile: 'border-foreground bg-foreground text-background dark:text-card',
        icon: 'bg-current/15',
        bar: 'bg-current/20',
    },
    plain: {
        tile: 'border-card-border bg-card',
        icon: 'bg-muted',
        bar: 'bg-border/70',
    },
};

function lookOf(index: number): (typeof looks)['plain'] {
    if (props.empty) {
        return looks.empty;
    }

    return index === 0 ? looks.first : looks.plain;
}
</script>

<template>
    <section
        aria-label="Figures"
        class="grid grid-cols-2 gap-2.5 md:gap-4 xl:grid-cols-4"
    >
        <div
            v-for="(figure, index) in figures"
            :key="figure.key"
            :class="[
                'flex min-w-0 flex-col gap-3 rounded-card border p-3.5 md:gap-3.5 md:p-4.5',
                lookOf(index).tile,
            ]"
        >
            <div class="flex min-h-7 items-center gap-2 md:gap-2.5">
                <span
                    :class="[
                        'grid size-8 shrink-0 place-items-center rounded-md md:size-9 xl:max-[85rem]:hidden',
                        lookOf(index).icon,
                    ]"
                >
                    <component :is="icons[figure.key]" class="size-4.5" />
                </span>
                <h2
                    class="min-w-0 truncate text-[0.84375rem] font-semibold md:text-[0.90625rem]"
                >
                    {{ figure.label }}
                </h2>
                <span
                    v-if="figure.delta && !empty"
                    :class="[
                        'ml-auto inline-flex min-h-6 shrink-0 items-center rounded-full px-2.5 text-xs font-medium tabular-nums max-md:hidden',
                        index === 0 ? 'bg-current/15' : tones[figure.tone],
                    ]"
                    ><span :class="index === 0 && 'text-background'">{{
                        figure.delta
                    }}</span></span
                >
            </div>
            <div class="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
                <span
                    :class="[
                        'text-[1.875rem] leading-none font-semibold tracking-[-0.035em] tabular-nums md:text-[2.125rem]',
                        figure.value === null && 'text-muted-foreground',
                    ]"
                    >{{ figure.value ?? '–'
                    }}{{ figure.value === null ? '' : figure.unit }}</span
                >
                <span
                    :class="[
                        'text-sm',
                        !empty && index === 0
                            ? 'opacity-70'
                            : 'text-muted-foreground',
                    ]"
                    >{{ figure.about }}</span
                >
            </div>
            <XProgress
                :value="figure.share"
                size="sm"
                color="currentColor"
                :class="lookOf(index).bar"
                :label="`${figure.label}: ${figure.value ?? 0}${figure.unit} ${figure.about}`"
            />
        </div>
    </section>
</template>
