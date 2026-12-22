<script setup lang="ts">
import { router, useForm, usePage } from '@inertiajs/vue3';
import { computed, ref } from 'vue';
import { XActivityFeed } from '@/components/x/activity-feed';
import { XButton } from '@/components/x/button';
import { XCommentBox } from '@/components/x/comment-box';
import type { XMentionPerson } from '@/components/x/comment-box';
import { useXConfirmPopup } from '@/components/x/confirm-popup';
import { destroy, store, update } from '@/routes/projects/comments';
import type { Id } from '@/types';
import type { ProjectActivity } from '@/types/projects';

/* A project's history with the comment box above it. People edit and delete their own comments in place. */
const props = withDefaults(
    defineProps<{
        project: string;
        items: ProjectActivity[];
        /** Who the box lists after @. */
        people: XMentionPerson[];
        /** An archived project takes no comments. */
        readonly?: boolean;
        label?: string;
        /** A heading for each day, as on the Activity tab. */
        groupByDay?: boolean;
    }>(),
    {
        readonly: false,
        label: 'What happened in this project',
        groupByDay: false,
    },
);

const page = usePage();
const popup = useXConfirmPopup();

const author = computed(() => ({
    name: page.props.auth.user?.name ?? 'You',
    src: page.props.auth.user?.avatar,
}));

const visit = {
    preserveScroll: true,
    preserveState: true,
};

const form = useForm({
    body: '',
    files: [] as File[],
});

// The first problem with the words or with any of the files.
const formError = computed(
    () =>
        form.errors.body ??
        Object.entries(form.errors).find(([field]) =>
            field.startsWith('files'),
        )?.[1],
);

function post(): void {
    form.post(store({ project: props.project }).url, {
        ...visit,
        forceFormData: form.files.length > 0,
        onSuccess: () => form.reset(),
    });
}

const editing = ref<Id | null>(null);
const draft = useForm({ body: '' });

function edit(item: ProjectActivity): void {
    draft.clearErrors();
    draft.body = item.comment ?? '';
    editing.value = item.commentId ?? null;
}

function save(): void {
    if (editing.value === null) {
        return;
    }

    draft.patch(
        update({
            project: props.project,
            comment: editing.value,
        }).url,
        {
            ...visit,
            onSuccess: () => (editing.value = null),
        },
    );
}

async function remove(item: ProjectActivity, event: MouseEvent): Promise<void> {
    const confirmed = await popup.require({
        target: event,
        title: 'Delete this comment?',
        description: 'It goes from the activity for everyone.',
        confirmLabel: 'Delete',
        severity: 'danger',
        align: 'start',
    });

    if (confirmed && item.commentId !== undefined) {
        router.delete(
            destroy({
                project: props.project,
                comment: item.commentId,
            }).url,
            visit,
        );
    }
}
</script>

<template>
    <div class="flex flex-col gap-6">
        <XCommentBox
            v-if="!readonly"
            v-model="form.body"
            v-model:files="form.files"
            :people
            :author
            attach
            :busy="form.processing"
            :error="formError"
            @submit="post"
        />
        <XActivityFeed :items :label :group-by-day>
            <template #comment="{ item }">
                <XCommentBox
                    v-if="
                        editing !== null &&
                        (item as ProjectActivity).commentId === editing
                    "
                    v-model="draft.body"
                    :people
                    label="Edit your comment"
                    submit-text="Save"
                    cancel-text="Cancel"
                    :busy="draft.processing"
                    :error="draft.errors.body"
                    class="w-full"
                    @submit="save"
                    @cancel="editing = null"
                />
            </template>
            <template #actions="{ item }">
                <template
                    v-if="
                        (item as ProjectActivity).mine &&
                        !readonly &&
                        (item as ProjectActivity).commentId !== editing
                    "
                >
                    <XButton
                        size="xs"
                        severity="neutral"
                        scheme="ghost"
                        @click="edit(item as ProjectActivity)"
                    >
                        Edit
                    </XButton>
                    <XButton
                        size="xs"
                        severity="neutral"
                        scheme="ghost"
                        @click="remove(item as ProjectActivity, $event)"
                    >
                        Delete
                    </XButton>
                </template>
            </template>
            <template #empty>
                No activity yet. Comments and changes show here.
            </template>
        </XActivityFeed>
    </div>
</template>
