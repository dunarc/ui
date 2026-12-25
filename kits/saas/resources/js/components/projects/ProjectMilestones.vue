<script setup lang="ts">
import { Eye, EyeOff, Plus, Trash } from '@dunarc/icons';
import { router, useForm } from '@inertiajs/vue3';
import { computed, ref } from 'vue';
import { XButton } from '@/components/x/button';
import { XCheckbox } from '@/components/x/checkbox';
import { XInput } from '@/components/x/input';
import { destroy, store, update } from '@/routes/projects/milestones';
import type { Milestone } from '@/types/projects';

/* The project's milestones: tick one off, add one with Enter, or hide the done ones. */
const props = defineProps<{
    project: string;
    milestones: Milestone[];
    /** An archived project can be read, not changed. */
    readonly?: boolean;
}>();

const hideDone = ref(false);
const adding = useForm({ title: '' });

const done = computed(
    () => props.milestones.filter((milestone) => milestone.done).length,
);
const shown = computed(() =>
    hideDone.value
        ? props.milestones.filter((milestone) => !milestone.done)
        : props.milestones,
);

function toggle(milestone: Milestone, checked: boolean): void {
    router.patch(
        update({
            project: props.project,
            milestone: milestone.id,
        }).url,
        { done: checked },
        {
            preserveScroll: true,
            preserveState: true,
        },
    );
}

function remove(milestone: Milestone): void {
    router.delete(
        destroy({
            project: props.project,
            milestone: milestone.id,
        }).url,
        {
            preserveScroll: true,
            preserveState: true,
        },
    );
}

function add(): void {
    if (!adding.title.trim()) {
        return;
    }

    adding.post(store({ project: props.project }).url, {
        preserveScroll: true,
        preserveState: true,
        onSuccess: () => adding.reset(),
    });
}
</script>

<template>
    <section
        class="overflow-hidden rounded-card border border-card-border bg-card"
        aria-labelledby="milestones-title"
    >
        <div
            class="flex items-center gap-2.5 border-b border-border px-5 py-3.5"
        >
            <h2 id="milestones-title" class="text-[0.9375rem] font-semibold">
                Milestones
            </h2>
            <span
                v-if="milestones.length"
                class="font-mono text-[0.8125rem] text-muted-foreground"
                >{{ done }} of {{ milestones.length }} done</span
            >
            <XButton
                v-if="done"
                size="sm"
                severity="secondary"
                scheme="ghost"
                class="ml-auto"
                :aria-pressed="hideDone"
                @click="hideDone = !hideDone"
            >
                <component :is="hideDone ? Eye : EyeOff" class="size-4" />
                {{ hideDone ? 'Show done' : 'Hide done' }}
            </XButton>
        </div>
        <ul class="flex flex-col px-2 py-1.5" role="list">
            <li
                v-for="milestone in shown"
                :key="milestone.id"
                class="group flex items-center gap-3 rounded-lg px-3 py-1.5 hover:bg-muted"
            >
                <XCheckbox
                    :model-value="milestone.done"
                    :label="milestone.title"
                    :disabled="readonly"
                    :class="[
                        'min-w-0 flex-1',
                        milestone.done &&
                            '[&_label]:text-muted-foreground [&_label]:line-through',
                    ]"
                    @update:model-value="toggle(milestone, $event === true)"
                />
                <span
                    v-if="milestone.due"
                    class="font-mono text-xs text-muted-foreground"
                    >{{ milestone.due }}</span
                >
                <XButton
                    v-if="!readonly"
                    icon
                    size="sm"
                    severity="neutral"
                    scheme="ghost"
                    class="size-7 text-muted-foreground opacity-0 group-hover:opacity-100 focus-visible:opacity-100"
                    :aria-label="`Remove ${milestone.title}`"
                    @click="remove(milestone)"
                >
                    <Trash class="size-3.5" />
                </XButton>
            </li>
            <li v-if="!readonly" class="px-3 py-1.5">
                <form @submit.prevent="add">
                    <XInput
                        v-model="adding.title"
                        plain
                        aria-label="Add a milestone"
                        placeholder="Add a milestone, then press Enter"
                        maxlength="120"
                        :error="adding.errors.title"
                        class="h-8 text-sm"
                    >
                        <template #leading><Plus /></template>
                    </XInput>
                </form>
            </li>
        </ul>
    </section>
</template>
