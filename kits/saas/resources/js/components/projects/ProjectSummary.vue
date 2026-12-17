<script setup lang="ts">
import { computed } from 'vue';
import { activityTime } from '@/components/x/activity-feed';
import { XProgress } from '@/components/x/progress';
import type { ProjectShowProps } from '@/types/projects';

/* The strip at the top of a project: progress, due date, milestones and the last thing that happened. */
const props = defineProps<Pick<ProjectShowProps, 'project' | 'lastUpdate'>>();

const segments = computed(() =>
    Array.from(
        { length: props.project.milestones.total },
        (_, index) => index < props.project.milestones.done,
    ),
);
</script>

<template>
    <div
        class="grid grid-cols-[repeat(auto-fit,minmax(min(10.5rem,100%),1fr))] overflow-hidden rounded-card border border-card-border bg-card [&>div]:border-card-border [&>div:not(:last-child)]:border-b sm:[&>div:not(:last-child)]:border-r sm:[&>div:not(:last-child)]:border-b-0"
    >
        <div class="flex items-center gap-3.5 px-4.5 py-4">
            <XProgress
                variant="ring"
                :value="project.progress"
                :tone="project.stage === 'done' ? 'success' : 'primary'"
                :label="`${project.name}, done`"
            />
            <span class="flex flex-col gap-0.75">
                <span class="text-[0.8125rem] text-muted-foreground"
                    >Progress</span
                >
                <span
                    class="font-mono text-[1.375rem] font-medium tracking-[-0.03em]"
                >
                    {{ project.progress }}%
                </span>
            </span>
        </div>
        <div class="flex flex-col gap-0.75 px-4.5 py-4">
            <span class="text-[0.8125rem] text-muted-foreground">Due</span>
            <span
                :class="[
                    'font-mono text-[1.375rem] font-medium tracking-[-0.03em]',
                    project.late && 'text-destructive-ink',
                ]"
            >
                {{ project.due ?? 'No date' }}
            </span>
            <span
                v-if="project.dueLong"
                :class="[
                    'text-[0.8125rem]',
                    project.late
                        ? 'text-destructive-ink'
                        : 'text-muted-foreground',
                ]"
            >
                {{ project.dueLong }}
            </span>
        </div>
        <div class="flex flex-col gap-0.75 px-4.5 py-4">
            <span class="text-[0.8125rem] text-muted-foreground"
                >Milestones</span
            >
            <span
                class="font-mono text-[1.375rem] font-medium tracking-[-0.03em]"
            >
                {{ project.milestones.done
                }}<span class="text-sm text-muted-foreground">
                    / {{ project.milestones.total }}</span
                >
            </span>
            <span
                v-if="segments.length"
                class="mt-1 grid gap-0.75"
                :style="{
                    gridTemplateColumns: `repeat(${segments.length}, minmax(0, 1fr))`,
                }"
                aria-hidden="true"
            >
                <span
                    v-for="(done, index) in segments"
                    :key="index"
                    :class="[
                        'h-1.25 rounded-xs',
                        done ? 'bg-primary' : 'bg-border-strong',
                    ]"
                />
            </span>
        </div>
        <div class="flex min-w-0 flex-col gap-0.75 px-4.5 py-4">
            <span class="text-[0.8125rem] text-muted-foreground"
                >Last update</span
            >
            <template v-if="lastUpdate">
                <span class="mt-1 truncate text-[0.9375rem] font-medium">
                    {{ lastUpdate.text }}
                </span>
                <span class="text-[0.8125rem] text-muted-foreground">
                    {{ lastUpdate.who }} ·
                    <time :datetime="lastUpdate.at">{{
                        activityTime(lastUpdate.at)
                    }}</time>
                </span>
            </template>
            <span v-else class="mt-1 text-[0.9375rem] text-muted-foreground">
                Nothing yet
            </span>
        </div>
    </div>
</template>
