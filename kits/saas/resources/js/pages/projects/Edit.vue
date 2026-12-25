<script setup lang="ts">
import { Calendar } from '@dunarc/icons';
import { Head, router, setLayoutProps } from '@inertiajs/vue3';
import {
    computed,
    onBeforeUnmount,
    ref,
    useTemplateRef,
    watchEffect,
} from 'vue';
import { z } from 'zod';
import DeleteProjectDialog from '@/components/projects/DeleteProjectDialog.vue';
import { statusDot } from '@/components/projects/status';
import { XAutocomplete } from '@/components/x/autocomplete';
import { XAvatar } from '@/components/x/avatar';
import { XButton } from '@/components/x/button';
import { XDatePicker, type XDateValue } from '@/components/x/date-picker';
import { useXForm } from '@/components/x/form';
import { XInput } from '@/components/x/input';
import { XRadioCards } from '@/components/x/radio-cards';
import { XSaveBar } from '@/components/x/save-bar';
import { XTextarea } from '@/components/x/textarea';
// @kit teams
import { XUserSelect } from '@/components/x/user-select';
// @end
import { archive, index, show, update } from '@/routes/projects';
import type { ProjectEditProps, ProjectStage } from '@/types/projects';

/* Everything about a project in sections, with the save bar along the bottom while there are changes. */
const props = defineProps<ProjectEditProps>();

watchEffect(() =>
    setLayoutProps({
        title: 'Edit',
        trail: [
            { title: 'Projects', href: index().url },
            {
                title: props.project.name,
                href: show({ project: props.project.key }).url,
            },
        ],
    }),
);

const DATE_ORDER = 'The due date must be after the start date.';

const form = useXForm(
    z
        .object({
            name: z
                .string()
                .trim()
                .min(1, 'Give the project a name.')
                .max(120, 'Keep the name under 120 characters.'),
            description: z
                .string()
                .max(
                    props.descriptionMax,
                    `Keep the description under ${props.descriptionMax.toLocaleString()} characters.`,
                ),
            area: z.string().max(40, 'Keep the area under 40 characters.'),
            starts_on: z.string().nullable(),
            due_on: z.string().nullable(),
        })
        .refine(
            (data) =>
                !data.starts_on ||
                !data.due_on ||
                data.due_on >= data.starts_on,
            {
                path: ['due_on'],
                message: DATE_ORDER,
            },
        ),
    {
        name: props.project.name,
        description: props.project.description ?? '',
        status: props.project.stage,
        area: props.project.area ?? '',
        starts_on: props.project.startsOn,
        due_on: props.project.dueOn,
        // @kit teams
        owner_id: props.project.ownerId,
        members: props.project.memberIds,
        visibility: props.project.visibility,
        // @end
    },
);

const labels: Record<string, string> = {
    name: 'Name',
    description: 'description',
    status: 'status',
    area: 'area',
    starts_on: 'start date',
    due_on: 'due date',
    // @kit teams
    owner_id: 'owner',
    members: 'members',
    visibility: 'who can see it',
    // @end
};

const initial = computed(() => ({
    name: props.project.name,
    description: props.project.description ?? '',
    status: props.project.stage,
    area: props.project.area ?? '',
    starts_on: props.project.startsOn,
    due_on: props.project.dueOn,
    // @kit teams
    owner_id: props.project.ownerId,
    members: props.project.memberIds,
    visibility: props.project.visibility,
    // @end
}));

const changed = computed(() =>
    (Object.keys(initial.value) as (keyof typeof initial.value)[]).filter(
        (key) =>
            JSON.stringify(form[key]) !== JSON.stringify(initial.value[key]),
    ),
);

// Shown as soon as the dates are the wrong way round, not only after Save.
const dateError = computed(() =>
    form.starts_on && form.due_on && form.due_on < form.starts_on
        ? DATE_ORDER
        : undefined,
);
const errorCount = computed(
    () =>
        new Set([
            ...Object.keys(form.errors),
            ...(dateError.value ? ['due_on'] : []),
        ]).size,
);

/** "Name, status and due date. Fix 1 error to save." */
const summary = computed(() => {
    const names = changed.value.map((key) => labels[key]!);
    const last = names.pop();
    const list = names.length ? `${names.join(', ')} and ${last}` : last;
    const fields = list ? `${list[0]!.toUpperCase()}${list.slice(1)}.` : '';

    if (errorCount.value === 0) {
        return fields;
    }

    return `${fields} Fix ${errorCount.value} ${errorCount.value === 1 ? 'error' : 'errors'} to save.`.trim();
});

const startsOn = computed<XDateValue>({
    get: () => form.starts_on,
    set: (value) => (form.starts_on = typeof value === 'string' ? value : null),
});
const dueOn = computed<XDateValue>({
    get: () => form.due_on,
    set: (value) => (form.due_on = typeof value === 'string' ? value : null),
});

const statusOptions = computed(() =>
    props.statuses.map((option) => ({
        value: option.value,
        label: option.label,
        description: option.note,
    })),
);

function save(): void {
    if (dateError.value) {
        return;
    }

    form.put(update({ project: props.project.key }).url, {
        preserveScroll: true,
        // The page comes back with the saved values, which become the new start.
        onSuccess: () => form.defaults(),
    });
}

// @kit teams
/* People: the owner, the members, and who can see it. */
const people = computed(() =>
    props.people.map((person) => ({
        value: person.id,
        label: person.name,
        description: person.jobTitle ?? person.email,
        image: person.avatar ?? undefined,
    })),
);
const owner = computed({
    get: () => form.owner_id,
    set: (value) => {
        if (typeof value === 'number') {
            form.owner_id = value;
            form.members = form.members.filter((id) => id !== value);
        }
    },
});
const members = computed({
    get: () => form.members,
    set: (value) =>
        (form.members = (Array.isArray(value) ? value : []).filter(
            (id): id is number => typeof id === 'number',
        )),
});
const visibilities = computed(() => [
    {
        value: 'team',
        label: 'Everyone in the team',
        description: `All ${props.people.length} members can open it`,
    },
    {
        value: 'members',
        label: 'Only its members',
        description: 'Owners and admins always can',
    },
]);

// @end
const bar = useTemplateRef('bar');

// A link inside the app while there are changes shakes the bar instead of leaving.
const stop = router.on('before', (event) => {
    const { method, prefetch } = event.detail.visit;

    if (!form.isDirty || method !== 'get' || prefetch) {
        return;
    }

    bar.value?.nudge();

    return false;
});

onBeforeUnmount(stop);

const deleting = ref(false);

function archiveProject(): void {
    router.post(
        archive({ project: props.project.key }).url,
        {},
        { preserveScroll: true },
    );
}
</script>

<template>
    <Head :title="`Edit ${project.name}`" />

    <form
        class="mx-auto flex w-full max-w-250 flex-col pb-24 md:px-2 md:py-4"
        novalidate
        @submit.prevent="save"
    >
        <div class="flex items-center gap-3.5 pb-4.5">
            <XAvatar
                :name="project.name"
                shape="square"
                size="md"
                :color="project.colour"
                class="size-11 rounded-xl"
                decorative
            />
            <div class="flex flex-col gap-0.75">
                <h1 class="text-[1.625rem] font-semibold tracking-[-0.03em]">
                    Edit project
                </h1>
                <span class="text-[0.8125rem] text-muted-foreground">
                    {{ project.name }} ·
                    <span class="font-mono">{{ project.key }}</span>
                </span>
            </div>
        </div>

        <section
            class="flex flex-wrap gap-x-10 gap-y-4 border-t border-border py-6.5"
            aria-labelledby="basics-title"
        >
            <div class="flex flex-[1_1_15rem] flex-col gap-1.5">
                <h2 id="basics-title" class="text-[0.9375rem] font-semibold">
                    Basics
                </h2>
                <p class="text-[0.8125rem]/relaxed text-muted-foreground">
                    The name people see in lists, search and the overview.
                </p>
            </div>
            <div class="flex min-w-0 flex-[2_1_30rem] flex-col gap-4.5">
                <div class="grid gap-3.5 sm:grid-cols-[minmax(0,1fr)_10rem]">
                    <XInput
                        v-model="form.name"
                        label="Name"
                        maxlength="120"
                        required
                        :error="form.errors.name"
                        :hint="
                            form.name !== initial.name ? 'Changed' : undefined
                        "
                    />
                    <XInput
                        :model-value="project.key"
                        label="Key"
                        readonly
                        hint="Set when it was made"
                        class="font-mono"
                    />
                </div>
                <XTextarea
                    v-model="form.description"
                    label="Description"
                    toolbar
                    counter
                    :maxlength="descriptionMax"
                    :rows="5"
                    :error="form.errors.description"
                />
                <XAutocomplete
                    v-model="form.area"
                    label="Area"
                    hint="Such as Design or Marketing. The list can filter by it."
                    :options="areas"
                    :error="form.errors.area"
                />
            </div>
        </section>

        <section
            class="flex flex-wrap gap-x-10 gap-y-4 border-t border-border py-6.5"
            aria-labelledby="status-title"
        >
            <div class="flex flex-[1_1_15rem] flex-col gap-1.5">
                <h2 id="status-title" class="text-[0.9375rem] font-semibold">
                    Status and dates
                </h2>
                <p class="text-[0.8125rem]/relaxed text-muted-foreground">
                    Projects past their due date show as overdue on the
                    overview.
                </p>
            </div>
            <div class="flex min-w-0 flex-[2_1_30rem] flex-col gap-4.5">
                <XRadioCards
                    v-model="form.status"
                    :options="statusOptions"
                    :columns="4"
                    label="Status"
                    :error="form.errors.status"
                >
                    <template #option="{ option }">
                        <span class="flex flex-col gap-1.5">
                            <span
                                class="flex items-center gap-1.75 text-sm font-medium"
                            >
                                <span
                                    class="size-2 rounded-full"
                                    :style="{
                                        background: statusDot(
                                            option.value as ProjectStage,
                                        ),
                                    }"
                                />
                                {{ option.label }}
                            </span>
                            <span class="text-xs text-muted-foreground">{{
                                option.description
                            }}</span>
                        </span>
                    </template>
                </XRadioCards>
                <div class="grid gap-3.5 sm:grid-cols-2">
                    <XDatePicker
                        v-model="startsOn"
                        label="Start date"
                        clearable
                        :error="form.errors.starts_on"
                    />
                    <XDatePicker
                        v-model="dueOn"
                        label="Due date"
                        clearable
                        :presets="['next-friday', 'in-2-weeks', 'end-of-month']"
                        :error="dateError ?? form.errors.due_on"
                    />
                </div>
            </div>
        </section>

        <!-- @kit teams -->
        <section
            class="flex flex-wrap gap-x-10 gap-y-4 border-t border-border py-6.5"
            aria-labelledby="people-title"
        >
            <div class="flex flex-[1_1_15rem] flex-col gap-1.5">
                <h2 id="people-title" class="text-[0.9375rem] font-semibold">
                    People
                </h2>
                <p class="text-[0.8125rem]/relaxed text-muted-foreground">
                    The owner answers for the project. Members get updates when
                    it changes.
                </p>
            </div>
            <div class="flex min-w-0 flex-[2_1_30rem] flex-col gap-4.5">
                <XUserSelect
                    v-model="owner"
                    label="Owner"
                    :options="people"
                    :disabled="!project.can.delete"
                    :hint="
                        project.can.delete
                            ? undefined
                            : 'Only the owner, or an owner or admin of the team, can hand it on.'
                    "
                    :error="form.errors.owner_id"
                />
                <XUserSelect
                    v-model="members"
                    label="Members"
                    multiple
                    placeholder="Add people"
                    :options="
                        people.filter(
                            (person) => person.value !== form.owner_id,
                        )
                    "
                    :error="form.errors.members"
                />
                <XRadioCards
                    v-model="form.visibility"
                    :options="visibilities"
                    :columns="2"
                    label="Who can see it"
                    :error="form.errors.visibility"
                />
            </div>
        </section>

        <!-- @end -->
        <section
            class="flex flex-wrap gap-x-10 gap-y-4 border-t border-border py-6.5"
            aria-labelledby="danger-title"
        >
            <div class="flex flex-[1_1_15rem] flex-col gap-1.5">
                <h2
                    id="danger-title"
                    class="text-[0.9375rem] font-semibold text-destructive-ink"
                >
                    Danger zone
                </h2>
                <p class="text-[0.8125rem]/relaxed text-muted-foreground">
                    Archived projects come back any time. Deleted ones can be
                    restored for {{ project.keepDays }} days.
                </p>
            </div>
            <div
                class="flex min-w-0 flex-[2_1_30rem] flex-col rounded-card border border-destructive/30"
            >
                <div
                    class="flex flex-wrap items-center gap-4 border-b border-destructive/20 px-4.5 py-4"
                >
                    <span class="flex min-w-0 flex-1 flex-col gap-0.75">
                        <span class="text-sm font-medium"
                            >Archive this project</span
                        >
                        <span class="text-[0.8125rem] text-muted-foreground"
                            >Hides it from the list and the overview. Bring it
                            back any time.</span
                        >
                    </span>
                    <XButton
                        severity="secondary"
                        scheme="outline"
                        :disabled="project.archived"
                        @click="archiveProject"
                    >
                        {{ project.archived ? 'Archived' : 'Archive' }}
                    </XButton>
                </div>
                <div
                    v-if="project.can.delete"
                    class="flex flex-wrap items-center gap-4 px-4.5 py-4"
                >
                    <span class="flex min-w-0 flex-1 flex-col gap-0.75">
                        <span class="text-sm font-medium"
                            >Delete this project</span
                        >
                        <span class="text-[0.8125rem] text-muted-foreground"
                            >Removes it with its milestones and activity. It can
                            be restored for {{ project.keepDays }} days.</span
                        >
                    </span>
                    <XButton severity="danger" @click="deleting = true">
                        Delete…
                    </XButton>
                </div>
            </div>
        </section>

        <XSaveBar
            ref="bar"
            :dirty="form.isDirty"
            :saving="form.processing"
            :disabled="errorCount > 0"
            :description="summary"
            @save="save"
            @discard="form.reset()"
        />
    </form>

    <DeleteProjectDialog
        v-model:open="deleting"
        :project
        :counts="{
            milestones: project.milestones.total,
            files: project.fileCount,
            events: project.events,
        }"
        :keep-days="project.keepDays"
    />
</template>
