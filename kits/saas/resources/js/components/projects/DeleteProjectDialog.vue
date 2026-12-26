<script setup lang="ts">
import { Trash } from '@dunarc/icons';
import { router } from '@inertiajs/vue3';
import { ref } from 'vue';
import { XButton } from '@/components/x/button';
import { XConfirmDialog } from '@/components/x/confirm';
import { archive, destroy } from '@/routes/projects';

/* "Delete Brand refresh?": type the name to confirm, or archive it instead. Undo shows in a toast after. */
const props = withDefaults(
    defineProps<{
        project: { key: string; name: string };
        /** What goes with it, when the page knows. */
        counts?: { milestones: number; files: number; events: number } | null;
        keepDays?: number;
        /** Stay on this page after, such as the list. The project's own pages go to the list. */
        stay?: boolean;
    }>(),
    {
        counts: null,
        keepDays: 30,
        stay: false,
    },
);

const open = defineModel<boolean>('open', { default: false });
const busy = ref(false);

function remove(): void {
    router.delete(destroy({ project: props.project.key }).url, {
        data: { stay: props.stay },
        preserveScroll: true,
        onStart: () => (busy.value = true),
        onFinish: () => (busy.value = false),
        onSuccess: () => (open.value = false),
    });
}

function archiveInstead(): void {
    router.post(
        archive({ project: props.project.key }).url,
        {},
        {
            preserveScroll: true,
            onStart: () => (busy.value = true),
            onFinish: () => (busy.value = false),
            onSuccess: () => (open.value = false),
        },
    );
}
</script>

<template>
    <XConfirmDialog
        v-model:open="open"
        :icon="Trash"
        :title="`Delete ${project.name}?`"
        :description="`This removes the project and everything in it. You can undo it straight away, and restore it for ${keepDays} days after that.`"
        :confirm-phrase="project.name"
        confirm-label="Delete project"
        :loading="busy"
        @confirm="remove"
    >
        <ul
            v-if="counts"
            class="grid grid-cols-3 gap-2"
            aria-label="What goes with it"
        >
            <li
                class="flex flex-col gap-0.5 rounded-lg border border-border px-3 py-2.5"
            >
                <span class="font-mono text-base font-medium">{{
                    counts.milestones
                }}</span>
                <span class="text-xs text-muted-foreground">{{
                    counts.milestones === 1 ? 'milestone' : 'milestones'
                }}</span>
            </li>
            <li
                class="flex flex-col gap-0.5 rounded-lg border border-border px-3 py-2.5"
            >
                <span class="font-mono text-base font-medium">{{
                    counts.files
                }}</span>
                <span class="text-xs text-muted-foreground">{{
                    counts.files === 1 ? 'file' : 'files'
                }}</span>
            </li>
            <li
                class="flex flex-col gap-0.5 rounded-lg border border-border px-3 py-2.5"
            >
                <span class="font-mono text-base font-medium">{{
                    counts.events
                }}</span>
                <span class="text-xs text-muted-foreground"
                    >comments and events</span
                >
            </li>
        </ul>
        <div
            class="flex flex-wrap items-center gap-3 rounded-lg bg-muted px-3.5 py-3 text-[0.8125rem] text-muted-foreground"
        >
            <span class="min-w-0 flex-1"
                >Only want it out of the way? Archiving keeps everything.</span
            >
            <XButton
                size="sm"
                severity="secondary"
                :disabled="busy"
                @click="archiveInstead"
            >
                Archive instead
            </XButton>
        </div>
    </XConfirmDialog>
</template>
