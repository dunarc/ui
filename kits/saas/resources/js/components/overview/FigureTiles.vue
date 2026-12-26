<script setup lang="ts">
import { CircleCheck, Clock, Folder, Timer } from '@dunarc/icons';
// @kit teams
import { Users } from '@dunarc/icons';
// @end
import { XKpiTile } from '@/components/x/kpi-tile';
import type { OverviewFigure } from '@/types/overview';
import type { Component } from 'vue';

/* The four tiles at the top of the overview, each with its last 12 weeks as small bars. */
defineProps<{ figures: OverviewFigure[] }>();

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

/** Each bar's height, as a share of the tallest. An empty week still shows a sliver. */
function heights(bars: number[]): number[] {
    const top = Math.max(...bars, 1);

    return bars.map((bar) => Math.max(8, Math.round((bar / top) * 100)));
}
</script>

<template>
    <!-- One row when all four fit, or two rows of two, so no tile sits alone. -->
    <section aria-label="Figures" class="@container">
        <div
            class="grid gap-3.5 @min-[30.375rem]:grid-cols-2 @min-[61.625rem]:grid-cols-4"
        >
            <XKpiTile
                v-for="figure in figures"
                :key="figure.key"
                :class="[
                    'gap-4.5 p-4.5',
                    figure.value === null &&
                        'border-dashed border-border-strong bg-transparent',
                ]"
            >
                <template #label>
                    <span class="flex items-center gap-2.5 text-foreground/80">
                        <span
                            class="grid size-8 place-items-center rounded-md bg-muted text-muted-foreground"
                        >
                            <component
                                :is="icons[figure.key]"
                                class="size-4.25"
                            />
                        </span>
                        {{ figure.label }}
                    </span>
                </template>
                <template #value>
                    <div class="flex items-end gap-3">
                        <div class="flex min-w-0 flex-1 flex-col gap-2">
                            <span class="flex items-baseline gap-1.5 font-mono">
                                <span
                                    :class="[
                                        'text-4xl leading-none font-medium tracking-[-0.04em]',
                                        figure.value === null &&
                                            'text-muted-foreground',
                                    ]"
                                    >{{ figure.value ?? '–' }}</span
                                >
                                <span
                                    v-if="figure.unit"
                                    class="text-sm font-normal text-muted-foreground"
                                    >{{ figure.unit }}</span
                                >
                            </span>
                            <span
                                v-if="figure.delta"
                                class="flex flex-wrap items-center gap-1.75 text-xs font-normal tracking-normal"
                            >
                                <span
                                    :class="[
                                        'rounded-sm px-1.5 py-0.5 font-mono font-medium',
                                        tones[figure.tone],
                                    ]"
                                    >{{ figure.delta }}</span
                                >
                                <span class="text-muted-foreground">{{
                                    figure.note
                                }}</span>
                            </span>
                        </div>
                        <div
                            v-if="figure.bars.length"
                            class="flex h-11 w-21 items-end gap-0.75"
                            aria-hidden="true"
                        >
                            <span
                                v-for="(height, index) in heights(figure.bars)"
                                :key="index"
                                :class="[
                                    'flex-1 rounded-[2px]',
                                    index === figure.bars.length - 1
                                        ? 'bg-primary'
                                        : 'bg-primary/30',
                                ]"
                                :style="{ height: `${height}%` }"
                            />
                        </div>
                    </div>
                </template>
            </XKpiTile>
        </div>
    </section>
</template>
