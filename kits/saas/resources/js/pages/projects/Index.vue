<script setup lang="ts">
import { Bookmark, Plus, Trash, Upload } from '@dunarc/icons';
import { Head, Link, router, useForm, usePage } from '@inertiajs/vue3';
import { computed } from 'vue';
import ProjectsBrowser from '@/components/projects/ProjectsBrowser.vue';
import ProjectsEmpty from '@/components/projects/ProjectsEmpty.vue';
import { XButton } from '@/components/x/button';
import { useXConfirm } from '@/components/x/confirm';
import { XInput } from '@/components/x/input';
import { XKbd } from '@/components/x/kbd';
import { XPopover } from '@/components/x/popover';
import { XTabs } from '@/components/x/tabs';
import { useNewProject } from '@/composables/useNewProject';
import {
    destroy as destroyView,
    store as storeView,
} from '@/routes/project-views';
import { importMethod, index } from '@/routes/projects';
import type { ProjectsIndexProps } from '@/types/projects';

defineOptions({ layout: { title: 'Projects' } });

/* The list and the board. app/Support/ProjectList.php reads the view, search and filters from the address. */
const props = defineProps<ProjectsIndexProps>();

const page = usePage();
const confirm = useXConfirm();
const newProject = useNewProject();

const total = computed(
    () => props.views.find((view) => view.value === 'all')?.count ?? 0,
);
const current = computed(() =>
    props.views.find((view) => view.value === props.query.view),
);

const workspace = computed(() => {
    // @kit teams
    if (page.props.team) {
        return page.props.team.current.name;
    }

    // @end
    return page.props.name;
});

const view = computed({
    get: () => props.query.view,
    set: (value: string) =>
        router.get(
            index().url,
            {
                ...(value !== 'all' && { view: value }),
                ...(props.query.mode === 'board' && { mode: 'board' }),
            },
            { preserveScroll: true },
        ),
});

/* Save view: the open search, filters and order under a name, as a new tab. */
const saving = useForm({ name: '' });

function saveView(close: () => void): void {
    const {
        search,
        status,
        area,
        due_preset,
        due_from,
        due_to,
        sort,
        direction,
    } = props.query;

    saving
        .transform((data) => ({
            ...data,
            search,
            status,
            area,
            due_preset,
            due_from,
            due_to,
            sort,
            direction,
        }))
        .post(storeView().url, {
            onSuccess: () => {
                saving.reset();
                close();
            },
        });
}

async function deleteView(): Promise<void> {
    const saved = current.value;

    if (!saved?.id) {
        return;
    }

    const sure = await confirm.require({
        title: `Delete the ${saved.label} view?`,
        description: 'The projects in it stay as they are.',
        icon: Trash,
        confirmLabel: 'Delete view',
    });

    if (sure) {
        router.delete(destroyView({ view: saved.id }).url);
    }
}
</script>

<template>
    <Head title="Projects" />

    <div class="mx-auto flex w-full max-w-330 flex-col gap-4.5 md:px-2 md:py-4">
        <ProjectsEmpty v-if="empty" />

        <template v-else>
            <section class="flex flex-wrap items-end gap-4">
                <div class="flex min-w-0 flex-[1_1_22rem] flex-col gap-1.5">
                    <div class="flex items-center gap-3">
                        <h1
                            class="text-[1.875rem] leading-tight font-semibold tracking-[-0.03em]"
                        >
                            Projects
                        </h1>
                        <span
                            class="grid h-6.5 place-items-center rounded-full bg-muted px-2.25 font-mono text-[0.8125rem] text-muted-foreground"
                            >{{ total }}</span
                        >
                    </div>
                    <p class="text-sm text-muted-foreground">
                        Everything {{ workspace }} is working on, in one list.
                    </p>
                </div>
                <div class="flex flex-wrap gap-2.5">
                    <XButton as-child severity="secondary" scheme="outline">
                        <Link :href="importMethod().url">
                            <Upload class="size-4" />
                            Import
                        </Link>
                    </XButton>
                    <XButton @click="newProject.start()">
                        <Plus class="size-4" />
                        New project
                        <XKbd>C</XKbd>
                    </XButton>
                </div>
            </section>

            <div class="relative">
                <div
                    class="flex flex-wrap justify-end gap-1 empty:hidden md:absolute md:top-1 md:right-0"
                >
                    <XPopover v-if="saveable" label="Save view" align="start">
                        <template #trigger>
                            <XButton
                                size="sm"
                                severity="secondary"
                                scheme="ghost"
                            >
                                <Bookmark class="size-4" />
                                Save view
                            </XButton>
                        </template>
                        <template #default="{ close }">
                            <form
                                class="flex w-64 flex-col gap-3"
                                @submit.prevent="saveView(close)"
                            >
                                <XInput
                                    v-model="saving.name"
                                    label="Name the view"
                                    placeholder="Design at risk"
                                    maxlength="40"
                                    :error="saving.errors.name"
                                    autofocus
                                />
                                <XButton
                                    type="submit"
                                    size="sm"
                                    :loading="saving.processing"
                                    :disabled="!saving.name.trim()"
                                >
                                    Save view
                                </XButton>
                            </form>
                        </template>
                    </XPopover>
                    <XButton
                        v-if="current?.saved"
                        size="sm"
                        severity="secondary"
                        scheme="ghost"
                        @click="deleteView"
                    >
                        <Trash class="size-4" />
                        Delete this view
                    </XButton>
                </div>
                <XTabs
                    v-model="view"
                    :items="views"
                    variant="underline"
                    label="Views"
                >
                    <template
                        v-for="item in views"
                        :key="item.value"
                        #[item.value]
                    >
                        <ProjectsBrowser
                            :key="item.value"
                            :query
                            :projects
                            :board
                            :areas
                            :statuses
                            :keep-days="keepDays"
                        />
                    </template>
                </XTabs>
            </div>
        </template>
    </div>
</template>
