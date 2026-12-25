<script setup lang="ts">
import {
    Archive,
    ArchiveRestore,
    Check,
    Copy,
    Download,
    Link as LinkIcon,
    MoreHorizontal,
    Pencil,
    Star,
    Trash,
    Undo,
} from '@dunarc/icons';
// @kit teams
import { ArrowLeftRight, Lock } from '@dunarc/icons';
// @end
import { Head, Link, router, setLayoutProps } from '@inertiajs/vue3';
// @kit billing
import { usePage } from '@inertiajs/vue3';
import type { SharedProps } from '@/types';
// @end
import {
    computed,
    onBeforeUnmount,
    onMounted,
    ref,
    useTemplateRef,
    watchEffect,
} from 'vue';
import DeleteProjectDialog from '@/components/projects/DeleteProjectDialog.vue';
import ActivityWeek from '@/components/activity/ActivityWeek.vue';
import ShowOlder from '@/components/activity/ShowOlder.vue';
import SortMenu from '@/components/activity/SortMenu.vue';
import ProjectFeed from '@/components/projects/ProjectFeed.vue';
import ProjectMilestones from '@/components/projects/ProjectMilestones.vue';
import ProjectSummary from '@/components/projects/ProjectSummary.vue';
// @kit teams
import MoveProjectDialog from '@/components/teams/MoveProjectDialog.vue';
import ProjectMembersTab from '@/components/teams/ProjectMembersTab.vue';
import { XAvatarGroup } from '@/components/x/avatar';
// @end
import { statusDot } from '@/components/projects/status';
import { XAlert } from '@/components/x/alert';
import { XAvatar } from '@/components/x/avatar';
import { XBadge } from '@/components/x/badge';
import { XButton } from '@/components/x/button';
import { useShortcut } from '@/components/x/command';
import {
    XDropdownMenu,
    XDropdownMenuItem,
    XDropdownMenuSeparator,
} from '@/components/x/dropdown-menu';
import { XKbd } from '@/components/x/kbd';
import {
    useMediaUploads,
    XMediaFileList,
    XMediaLibrary,
    XUploadDock,
    xMediaLabels,
} from '@/components/x/media-library';
import { XSelectButton } from '@/components/x/select-button';
import { XStatusBadge } from '@/components/x/status-badge';
import { XTabs } from '@/components/x/tabs';
import { useXToast } from '@/components/x/toast';
import {
    activity as activityPage,
    archive,
    duplicate,
    edit,
    exportMethod,
    files as filesPage,
    index,
    pin,
    show,
    status as setStatus,
    unarchive,
    unpin,
} from '@/routes/projects';
// @kit teams
import { members as membersPage } from '@/routes/projects';
// @end
import { projectFiles } from '@/lib/project-files';
import type { ProjectShowProps, ProjectStage } from '@/types/projects';

/* A project: what it is, how far along, what is left, and what happened. */
const props = defineProps<ProjectShowProps>();

const toast = useXToast();
const deleting = ref(false);

watchEffect(() =>
    setLayoutProps({
        title: props.project.name,
        trail: [{ title: 'Projects', href: index().url }],
    }),
);

const readonly = computed(() => props.project.archived);
/** Comments are for everyone who can open it; the rest is for people who can change it. */
const locked = computed(() => readonly.value || !props.project.can.update);
/** Milestones can be read, but not changed, on a plan without them. */
const milestonesLocked = computed(() => {
    let off = false;
    // @kit billing
    off = !usePage<SharedProps>().props.plan?.allows.includes('milestones');
    // @end

    return locked.value || off;
});

const tabPages: Record<string, (key: string) => { url: string }> = {
    overview: (key) => show({ project: key }),
    activity: (key) => activityPage({ project: key }),
    files: (key) => filesPage({ project: key }),
};
// @kit teams
tabPages.members = (key) => membersPage({ project: key });
const moving = ref(false);
// @end

/** The last line of Properties. */
const visibleTo = computed(() => {
    let text = 'Only you';
    // @kit teams
    text = props.project.visibilityLabel;
    // @end

    return text;
});

const tab = computed({
    get: () => props.tab,
    set: (value: string) =>
        router.visit((tabPages[value] ?? show)(props.project.key).url, {
            preserveScroll: true,
        }),
});
const tabs = computed(() => {
    const list = [
        {
            value: 'overview',
            label: 'Overview',
        },
        {
            value: 'activity',
            label: 'Activity',
            count: props.activity.total,
        },
        {
            value: 'files',
            label: 'Files',
            count: props.files.total,
        },
    ];
    // @kit teams
    list.push({
        value: 'members',
        label: 'Members',
        count: props.members.people.length,
    });
    // @end

    return list;
});

// Adding or deleting files changes the counts, the Files card and the activity. A batch of uploads reloads once.
let reloadTimer: ReturnType<typeof setTimeout> | undefined;

function filesChanged(): void {
    clearTimeout(reloadTimer);
    reloadTimer = setTimeout(
        () =>
            router.reload({
                only: ['files', 'activity', 'lastUpdate', 'project'],
            }),
        600,
    );
}

const library = projectFiles(props.project.key, filesChanged);

const fileLabels = {
    add: 'Upload files',
    search: 'Search by name or caption',
    dropHint:
        'Drop files anywhere on this page to add them. Files shared in comments show here too.',
};

// Upload on the Files card sends files straight away, with the same dock the Files tab uses.
const uploads = useMediaUploads({
    upload: library.upload,
    maxSize: props.files.maxMb,
});
const picker = useTemplateRef<HTMLInputElement>('picker');

function pickFiles(event: Event): void {
    const input = event.target as HTMLInputElement;

    if (input.files?.length) {
        uploads.add(input.files);
    }

    input.value = '';
}

const visit = {
    preserveScroll: true,
    preserveState: true,
};

function changeStatus(stage: ProjectStage): void {
    router.patch(
        setStatus({ project: props.project.key }).url,
        { status: stage },
        visit,
    );
}

function togglePin(): void {
    if (props.project.pinned) {
        router.delete(unpin({ project: props.project.key }).url, visit);
    } else {
        router.post(pin({ project: props.project.key }).url, {}, visit);
    }
}

async function copyLink(): Promise<void> {
    await navigator.clipboard.writeText(
        new URL(
            show({ project: props.project.key }).url,
            window.location.origin,
        ).href,
    );
    toast.success('Link copied');
}

function duplicateProject(): void {
    router.post(duplicate({ project: props.project.key }).url);
}

function toggleArchive(): void {
    if (props.project.archived) {
        router.delete(unarchive({ project: props.project.key }).url, visit);
    } else {
        router.post(archive({ project: props.project.key }).url, {}, visit);
    }
}

function exportCsv(): void {
    window.location.href = exportMethod({ project: props.project.key }).url;
}

// The Activity tab: a kind of line, the order, and twenty more lines each time.
const loadingOlder = ref(false);

function showHistory(query: {
    type?: string;
    sort?: string;
    shown?: number;
}): void {
    const current = props.history;
    const next = {
        type: query.type ?? current?.type ?? 'all',
        sort: query.sort ?? current?.sort ?? 'newest',
        shown: query.shown,
    };

    router.get(
        activityPage({ project: props.project.key }).url,
        {
            type: next.type === 'all' ? undefined : next.type,
            sort: next.sort === 'newest' ? undefined : next.sort,
            shown: next.shown,
        },
        {
            preserveScroll: true,
            preserveState: true,
            replace: true,
            only: ['activity', 'history'],
            onStart: () => (loadingOlder.value = query.shown !== undefined),
            onFinish: () => (loadingOlder.value = false),
        },
    );
}

const segments = computed(() => {
    const counts = props.history?.counts;

    return [
        {
            value: 'all',
            label: 'All',
            count: counts?.all,
        },
        {
            value: 'comments',
            label: 'Comments',
            count: counts?.comments,
        },
        {
            value: 'changes',
            label: 'Changes',
            count: counts?.changes,
        },
        {
            value: 'files',
            label: 'Files',
            count: counts?.files,
        },
    ];
});

const segment = computed({
    get: () => props.history?.type ?? 'all',
    set: (type: string) => showHistory({ type }),
});

const sort = computed({
    get: () => props.history?.sort ?? 'newest',
    set: (value: 'newest' | 'oldest') => showHistory({ sort: value }),
});

function showOlder(): void {
    showHistory({ shown: (props.activity.meta?.shown ?? 0) + 20 });
}

// E opens the edit page and ⌘D makes a copy, as Settings › Shortcuts lists.
useShortcut(() => !readonly.value && 'd', duplicateProject);

function onKeydown(event: KeyboardEvent): void {
    const target = event.target as HTMLElement | null;

    if (
        event.key.toLowerCase() !== 'e' ||
        event.metaKey ||
        event.ctrlKey ||
        event.altKey ||
        event.defaultPrevented ||
        locked.value ||
        target?.closest('input, textarea, select, [contenteditable]') ||
        document.querySelector('[role="dialog"], [role="menu"]')
    ) {
        return;
    }

    event.preventDefault();
    router.visit(edit({ project: props.project.key }).url);
}

onMounted(() => window.addEventListener('keydown', onKeydown));
onBeforeUnmount(() => {
    window.removeEventListener('keydown', onKeydown);
    clearTimeout(reloadTimer);
});
</script>

<template>
    <Head :title="project.name" />

    <div class="mx-auto flex w-full max-w-330 flex-col gap-5.5 md:px-2 md:py-3">
        <section class="flex flex-wrap items-start gap-4.5">
            <XAvatar
                :name="project.name"
                shape="square"
                size="lg"
                :color="project.colour"
                class="size-15 rounded-2xl text-xl"
                decorative
            />
            <div class="flex min-w-0 flex-[1_1_22rem] flex-col gap-2.25">
                <h1
                    class="text-[2rem] leading-[1.1] font-semibold tracking-[-0.035em]"
                >
                    {{ project.name }}
                </h1>
                <div
                    class="flex flex-wrap items-center gap-x-3 gap-y-2 text-[0.8125rem] text-muted-foreground"
                >
                    <span
                        class="rounded-md bg-muted px-1.75 py-0.75 font-mono text-xs"
                        >{{ project.key }}</span
                    >
                    <XStatusBadge :status="project.status" size="sm" />
                    <XBadge v-if="project.demo" tone="info">Demo</XBadge>
                    <template v-if="project.area">
                        <span>{{ project.area }}</span>
                        <span class="text-border-strong" aria-hidden="true"
                            >·</span
                        >
                    </template>
                    <span>{{ project.started }}</span>
                    <!-- @kit teams -->
                    <template v-if="project.visibility === 'members'">
                        <span class="text-border-strong" aria-hidden="true"
                            >·</span
                        >
                        <span class="inline-flex items-center gap-1.25"
                            ><Lock class="size-3.5" aria-hidden="true" />{{
                                project.visibilityLabel
                            }}</span
                        >
                    </template>
                    <!-- @end -->
                </div>
            </div>
            <div class="flex flex-wrap items-center gap-2">
                <XButton
                    icon
                    severity="secondary"
                    scheme="outline"
                    :aria-label="
                        project.pinned
                            ? 'Unpin from the menu'
                            : 'Pin to the menu'
                    "
                    :aria-pressed="project.pinned"
                    @click="togglePin"
                >
                    <Star
                        :class="[
                            'size-4',
                            project.pinned && 'fill-warning text-warning',
                        ]"
                    />
                </XButton>
                <XButton
                    icon
                    severity="secondary"
                    scheme="outline"
                    aria-label="Copy link"
                    @click="copyLink"
                >
                    <LinkIcon class="size-4" />
                </XButton>
                <XButton
                    v-if="!locked"
                    as-child
                    severity="secondary"
                    scheme="outline"
                >
                    <Link :href="edit({ project: project.key }).url">
                        <Pencil class="size-4" />
                        Edit
                        <XKbd>E</XKbd>
                    </Link>
                </XButton>
                <XDropdownMenu>
                    <template #trigger>
                        <XButton
                            icon
                            severity="secondary"
                            scheme="outline"
                            aria-label="More actions"
                        >
                            <MoreHorizontal class="size-4" />
                        </XButton>
                    </template>
                    <XDropdownMenuItem
                        :icon="Copy"
                        shortcut="⌘D"
                        @select="duplicateProject"
                    >
                        Duplicate
                    </XDropdownMenuItem>
                    <!-- @kit teams -->
                    <XDropdownMenuItem
                        v-if="members.moveTo.length && !readonly"
                        :icon="ArrowLeftRight"
                        @select="moving = true"
                    >
                        Move to another team…
                    </XDropdownMenuItem>
                    <!-- @end -->
                    <XDropdownMenuItem :icon="Download" @select="exportCsv">
                        Export as CSV
                    </XDropdownMenuItem>
                    <XDropdownMenuSeparator
                        v-if="project.can.update || project.can.delete"
                    />
                    <XDropdownMenuItem
                        v-if="project.can.update"
                        :icon="project.archived ? ArchiveRestore : Archive"
                        @select="toggleArchive"
                    >
                        {{ project.archived ? 'Unarchive' : 'Archive' }}
                    </XDropdownMenuItem>
                    <XDropdownMenuItem
                        v-if="project.can.delete"
                        :icon="Trash"
                        danger
                        @select="deleting = true"
                    >
                        Delete project…
                    </XDropdownMenuItem>
                </XDropdownMenu>
                <XButton
                    v-if="project.stage !== 'done' && !locked"
                    @click="changeStatus('done')"
                >
                    <Check class="size-4" />
                    Mark as done
                </XButton>
                <XButton
                    v-else-if="!locked"
                    severity="secondary"
                    @click="changeStatus('on_track')"
                >
                    <Undo class="size-4" />
                    Reopen
                </XButton>
            </div>
        </section>

        <XAlert
            v-if="project.archived"
            tone="neutral"
            :icon="Archive"
            :title="`Archived on ${project.archivedAt}`"
        >
            It is hidden from the list and the overview. Unarchive it to change
            it again.
            <template v-if="project.can.update" #actions>
                <XButton size="sm" severity="secondary" @click="toggleArchive">
                    Unarchive
                </XButton>
            </template>
        </XAlert>

        <XTabs
            v-model="tab"
            :items="tabs"
            variant="underline"
            label="Project sections"
        >
            <template #overview>
                <div class="flex flex-wrap items-start gap-4.5">
                    <div class="flex min-w-0 flex-[2_1_35rem] flex-col gap-4">
                        <ProjectSummary :project :last-update="lastUpdate" />

                        <section
                            class="flex flex-col gap-3 rounded-card border border-card-border bg-card p-5"
                            aria-labelledby="about-title"
                        >
                            <div class="flex items-center">
                                <h2
                                    id="about-title"
                                    class="text-[0.9375rem] font-semibold"
                                >
                                    About
                                </h2>
                                <XButton
                                    v-if="!locked"
                                    as-child
                                    size="sm"
                                    severity="primary"
                                    scheme="ghost"
                                    class="ml-auto"
                                >
                                    <Link
                                        :href="
                                            edit({ project: project.key }).url
                                        "
                                        >Edit</Link
                                    >
                                </XButton>
                            </div>
                            <!-- Markdown made safe on the server, in ProjectData::detail(). -->
                            <div
                                v-if="project.descriptionHtml"
                                class="max-w-170 text-[0.9375rem]/relaxed text-muted-foreground [&_a]:text-primary-ink [&_a]:underline [&_ol]:list-decimal [&_ol]:pl-5 [&_p+*]:mt-2 [&_strong]:text-foreground [&_ul]:list-disc [&_ul]:pl-5"
                                v-html="project.descriptionHtml"
                            />
                            <p v-else class="text-sm text-muted-foreground">
                                No description yet. Say what it is for and what
                                done looks like.
                            </p>
                        </section>

                        <ProjectMilestones
                            :project="project.key"
                            :milestones
                            :readonly="milestonesLocked"
                        />

                        <section
                            class="flex flex-col gap-4 rounded-card border border-card-border bg-card p-5"
                            aria-labelledby="activity-title"
                        >
                            <div class="flex items-center">
                                <h2
                                    id="activity-title"
                                    class="text-[0.9375rem] font-semibold"
                                >
                                    Activity
                                </h2>
                                <XButton
                                    v-if="
                                        activity.total > activity.items.length
                                    "
                                    as-child
                                    size="sm"
                                    severity="primary"
                                    scheme="ghost"
                                    class="ml-auto"
                                >
                                    <Link
                                        :href="
                                            activityPage({
                                                project: project.key,
                                            }).url
                                        "
                                        >See all {{ activity.total }}</Link
                                    >
                                </XButton>
                            </div>
                            <ProjectFeed
                                :project="project.key"
                                :items="activity.items"
                                :people="mentionable"
                                :readonly
                            />
                        </section>
                    </div>

                    <aside class="flex min-w-0 flex-[1_1_18rem] flex-col gap-4">
                        <section
                            class="rounded-card border border-card-border bg-card p-2"
                            aria-labelledby="properties-title"
                        >
                            <h2
                                id="properties-title"
                                class="px-3 pt-2.5 pb-2 text-[0.8125rem] font-medium text-muted-foreground"
                            >
                                Properties
                            </h2>
                            <dl
                                class="grid grid-cols-[6rem_minmax(0,1fr)] items-center gap-y-0.5 text-sm"
                            >
                                <dt class="px-3 py-2 text-muted-foreground">
                                    Status
                                </dt>
                                <dd>
                                    <XDropdownMenu v-if="!locked" align="start">
                                        <template #trigger>
                                            <XButton
                                                size="sm"
                                                severity="neutral"
                                                scheme="ghost"
                                                :aria-label="`Status, ${project.status.label}. Change it`"
                                            >
                                                <XStatusBadge
                                                    :status="project.status"
                                                    scheme="dot"
                                                    size="sm"
                                                />
                                            </XButton>
                                        </template>
                                        <XDropdownMenuItem
                                            v-for="option in statuses"
                                            :key="option.value"
                                            @select="changeStatus(option.value)"
                                        >
                                            <span
                                                class="size-1.75 rounded-full"
                                                :style="{
                                                    background: statusDot(
                                                        option.value,
                                                    ),
                                                }"
                                            />
                                            {{ option.label }}
                                        </XDropdownMenuItem>
                                    </XDropdownMenu>
                                    <XStatusBadge
                                        v-else
                                        :status="project.status"
                                        scheme="dot"
                                        size="sm"
                                        class="px-2.5"
                                    />
                                </dd>
                                <dt class="px-3 py-2 text-muted-foreground">
                                    Owner
                                </dt>
                                <dd class="flex items-center gap-2 px-2.5">
                                    <XAvatar
                                        :name="project.owner.name"
                                        :src="project.owner.avatar"
                                        size="xs"
                                        class="size-5.5"
                                        decorative
                                    />
                                    <span class="truncate">{{
                                        project.owner.name
                                    }}</span>
                                </dd>
                                <!-- @kit teams -->
                                <dt class="px-3 py-2 text-muted-foreground">
                                    Team
                                </dt>
                                <dd>
                                    <Link
                                        :href="
                                            membersPage({
                                                project: project.key,
                                            }).url
                                        "
                                        class="flex h-8.5 items-center gap-2 rounded-lg px-2.5 hover:bg-muted"
                                    >
                                        <XAvatarGroup
                                            :people="
                                                members.people.map(
                                                    (person) => ({
                                                        name: person.name,
                                                        src: person.avatar,
                                                    }),
                                                )
                                            "
                                            :max="4"
                                            size="xs"
                                        />
                                        <span class="text-muted-foreground"
                                            >{{ members.people.length }}
                                            {{
                                                members.people.length === 1
                                                    ? 'person'
                                                    : 'people'
                                            }}</span
                                        >
                                    </Link>
                                </dd>
                                <!-- @end -->
                                <dt class="px-3 py-2 text-muted-foreground">
                                    Start
                                </dt>
                                <dd class="px-2.5 font-mono text-[0.8125rem]">
                                    {{ project.startsLabel ?? '—' }}
                                </dd>
                                <dt class="px-3 py-2 text-muted-foreground">
                                    Due
                                </dt>
                                <dd
                                    :class="[
                                        'px-2.5 font-mono text-[0.8125rem]',
                                        project.late && 'text-destructive-ink',
                                    ]"
                                >
                                    {{ project.dueLabel ?? '—' }}
                                </dd>
                                <dt class="px-3 py-2 text-muted-foreground">
                                    Area
                                </dt>
                                <dd class="px-2.5">
                                    <span
                                        v-if="project.area"
                                        class="inline-flex h-6 items-center rounded-md bg-muted px-2.25 text-xs"
                                        >{{ project.area }}</span
                                    >
                                    <span v-else class="text-muted-foreground"
                                        >—</span
                                    >
                                </dd>
                                <dt class="px-3 py-2 text-muted-foreground">
                                    Visible to
                                </dt>
                                <dd class="px-2.5">{{ visibleTo }}</dd>
                            </dl>
                        </section>

                        <section
                            class="overflow-hidden rounded-card border border-card-border bg-card"
                            aria-labelledby="files-title"
                        >
                            <div class="flex items-center px-4 pt-2.5 pb-1.5">
                                <h2
                                    id="files-title"
                                    class="text-[0.8125rem] font-medium text-muted-foreground"
                                >
                                    Files
                                </h2>
                                <XButton
                                    v-if="!locked"
                                    size="sm"
                                    severity="primary"
                                    scheme="ghost"
                                    class="ml-auto"
                                    @click="picker?.click()"
                                >
                                    Upload
                                </XButton>
                                <input
                                    ref="picker"
                                    type="file"
                                    multiple
                                    class="hidden"
                                    tabindex="-1"
                                    aria-hidden="true"
                                    @change="pickFiles"
                                />
                            </div>
                            <XMediaFileList
                                :files="files.recent"
                                empty-text="No files yet. Upload one, or add it to a comment."
                                class="border-t border-border"
                            />
                            <Link
                                v-if="files.total > files.recent.length"
                                :href="filesPage({ project: project.key }).url"
                                class="block border-t border-border px-4 py-2.5 text-[0.8125rem] font-medium text-primary-ink hover:bg-muted"
                            >
                                See all {{ files.total }}
                            </Link>
                        </section>
                    </aside>
                </div>
            </template>

            <template #activity>
                <div v-if="history" class="flex flex-wrap items-start gap-4.5">
                    <div class="flex min-w-0 flex-[2_1_35rem] flex-col gap-4">
                        <div class="flex flex-wrap items-center gap-2.5">
                            <div class="max-w-full min-w-0">
                                <XSelectButton
                                    v-model="segment"
                                    :options="segments"
                                    aria-label="Show"
                                />
                            </div>
                            <div class="ms-auto">
                                <SortMenu v-model="sort" />
                            </div>
                        </div>
                        <section
                            class="rounded-card border border-card-border bg-card px-5 pt-4.5 pb-5"
                        >
                            <ProjectFeed
                                :project="project.key"
                                :items="activity.items"
                                :people="mentionable"
                                :readonly
                                group-by-day
                            />
                        </section>
                        <ShowOlder
                            v-if="activity.meta"
                            :shown="activity.items.length"
                            :total="activity.meta.total"
                            :busy="loadingOlder"
                            @more="showOlder"
                        />
                    </div>
                    <aside
                        class="flex min-w-0 flex-[1_1_18.75rem] flex-col gap-4"
                        aria-label="About this activity"
                    >
                        <ActivityWeek
                            :week="history.week"
                            done-label="Milestones done"
                        />
                        <section
                            v-if="history.people.length"
                            class="flex flex-col gap-3.5 rounded-card border border-card-border bg-card p-4"
                            aria-labelledby="people-title"
                        >
                            <h2
                                id="people-title"
                                class="text-[0.8125rem] font-medium text-muted-foreground"
                            >
                                Who took part
                            </h2>
                            <ul class="flex flex-col gap-3">
                                <li
                                    v-for="person in history.people"
                                    :key="person.id"
                                    class="flex items-center gap-2.5"
                                >
                                    <XAvatar
                                        decorative
                                        size="xs"
                                        :name="person.name"
                                        :src="person.avatar"
                                    />
                                    <span
                                        class="min-w-0 flex-1 truncate text-sm"
                                    >
                                        {{ person.name }}
                                        <span
                                            v-if="person.you"
                                            class="text-muted-foreground"
                                            >(you)</span
                                        >
                                    </span>
                                    <span
                                        class="font-mono text-xs text-muted-foreground tabular-nums"
                                        :aria-label="`${person.count} lines`"
                                        >{{ person.count }}</span
                                    >
                                </li>
                            </ul>
                        </section>
                        <!-- @kit teams -->
                        <section
                            class="flex flex-col gap-2 rounded-card border border-card-border bg-card p-4"
                            aria-labelledby="mentions-title"
                        >
                            <h2
                                id="mentions-title"
                                class="text-[0.8125rem] font-medium text-muted-foreground"
                            >
                                Mentions
                            </h2>
                            <p
                                class="text-sm leading-normal text-muted-foreground"
                            >
                                Type @ in a comment to bring someone in. The
                                list has everyone who can open this project.
                                They get a note in the bell, and an email if
                                their settings ask for one, with a link back to
                                the comment.
                            </p>
                        </section>
                        <!-- @end -->
                    </aside>
                </div>
            </template>

            <!-- @kit teams -->
            <template #members>
                <ProjectMembersTab :project="project.key" :members />
            </template>
            <!-- @end -->
            <template #files>
                <XMediaLibrary
                    :library
                    variant="panel"
                    :total-size="files.size"
                    :max-size="files.maxMb"
                    :labels="fileLabels"
                    remember="project-files-view"
                />
            </template>
        </XTabs>

        <XUploadDock
            :uploads="uploads.items.value"
            :labels="xMediaLabels"
            @retry="uploads.retry"
            @dismiss="uploads.dismiss"
            @clear="uploads.clear"
        />

        <!-- @kit teams -->
        <MoveProjectDialog v-model:open="moving" :project :members />
        <!-- @end -->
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
    </div>
</template>
