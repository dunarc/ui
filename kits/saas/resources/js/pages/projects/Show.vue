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
import { Head, Link, router, setLayoutProps } from '@inertiajs/vue3';
import { computed, onBeforeUnmount, onMounted, ref, watchEffect } from 'vue';
import DeleteProjectDialog from '@/components/projects/DeleteProjectDialog.vue';
import ProjectMilestones from '@/components/projects/ProjectMilestones.vue';
import ProjectSummary from '@/components/projects/ProjectSummary.vue';
import { statusDot } from '@/components/projects/status';
import { XActivityFeed } from '@/components/x/activity-feed';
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
import { XPagination } from '@/components/x/pagination';
import { XStatusBadge } from '@/components/x/status-badge';
import { XTabs } from '@/components/x/tabs';
import { useXToast } from '@/components/x/toast';
import {
    activity as activityPage,
    archive,
    duplicate,
    edit,
    exportMethod,
    index,
    pin,
    show,
    status as setStatus,
    unarchive,
    unpin,
} from '@/routes/projects';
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

const tab = computed({
    get: () => props.tab,
    set: (value: string) =>
        router.visit(
            value === 'activity'
                ? activityPage(props.project.key).url
                : show(props.project.key).url,
            { preserveScroll: true },
        ),
});
const tabs = computed(() => [
    { value: 'overview', label: 'Overview' },
    { value: 'activity', label: 'Activity', count: props.activity.total },
]);

const visit = { preserveScroll: true, preserveState: true };

function changeStatus(stage: ProjectStage): void {
    router.patch(setStatus(props.project.key).url, { status: stage }, visit);
}

function togglePin(): void {
    if (props.project.pinned) {
        router.delete(unpin(props.project.key).url, visit);
    } else {
        router.post(pin(props.project.key).url, {}, visit);
    }
}

async function copyLink(): Promise<void> {
    await navigator.clipboard.writeText(
        new URL(show(props.project.key).url, window.location.origin).href,
    );
    toast.success('Link copied');
}

function duplicateProject(): void {
    router.post(duplicate(props.project.key).url);
}

function toggleArchive(): void {
    if (props.project.archived) {
        router.delete(unarchive(props.project.key).url, visit);
    } else {
        router.post(archive(props.project.key).url, {}, visit);
    }
}

function exportCsv(): void {
    window.location.href = exportMethod(props.project.key).url;
}

function showActivityPage(page: number): void {
    router.get(activityPage(props.project.key).url, page > 1 ? { page } : {}, {
        preserveScroll: true,
        only: ['activity'],
    });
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
        readonly.value ||
        target?.closest('input, textarea, select, [contenteditable]') ||
        document.querySelector('[role="dialog"], [role="menu"]')
    ) {
        return;
    }

    event.preventDefault();
    router.visit(edit(props.project.key).url);
}

onMounted(() => window.addEventListener('keydown', onKeydown));
onBeforeUnmount(() => window.removeEventListener('keydown', onKeydown));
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
                    v-if="!readonly"
                    as-child
                    severity="secondary"
                    scheme="outline"
                >
                    <Link :href="edit(project.key).url">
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
                    <XDropdownMenuItem :icon="Download" @select="exportCsv">
                        Export as CSV
                    </XDropdownMenuItem>
                    <XDropdownMenuSeparator />
                    <XDropdownMenuItem
                        :icon="project.archived ? ArchiveRestore : Archive"
                        @select="toggleArchive"
                    >
                        {{ project.archived ? 'Unarchive' : 'Archive' }}
                    </XDropdownMenuItem>
                    <XDropdownMenuItem
                        :icon="Trash"
                        danger
                        @select="deleting = true"
                    >
                        Delete project…
                    </XDropdownMenuItem>
                </XDropdownMenu>
                <XButton
                    v-if="project.stage !== 'done' && !readonly"
                    severity="secondary"
                    @click="changeStatus('done')"
                >
                    <Check class="size-4" />
                    Mark as done
                </XButton>
                <XButton
                    v-else-if="!readonly"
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
            <template #actions>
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
                                    v-if="!readonly"
                                    as-child
                                    size="sm"
                                    severity="primary"
                                    scheme="ghost"
                                    class="ml-auto"
                                >
                                    <Link :href="edit(project.key).url"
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
                            :readonly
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
                                    <Link :href="activityPage(project.key).url"
                                        >See all {{ activity.total }}</Link
                                    >
                                </XButton>
                            </div>
                            <XActivityFeed
                                :items="activity.items"
                                label="What happened in this project"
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
                                    <XDropdownMenu
                                        v-if="!readonly"
                                        align="start"
                                    >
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
                                <dd class="px-2.5">Only you</dd>
                            </dl>
                        </section>
                    </aside>
                </div>
            </template>

            <template #activity>
                <section
                    class="flex max-w-200 flex-col gap-5 rounded-card border border-card-border bg-card p-5"
                >
                    <XActivityFeed
                        :items="activity.items"
                        label="What happened in this project"
                    />
                    <XPagination
                        v-if="activity.meta && activity.meta.last_page > 1"
                        :page="activity.meta.current_page"
                        :per-page="activity.meta.per_page"
                        :total="activity.meta.total"
                        label="Pages of activity"
                        @update:page="showActivityPage"
                    />
                </section>
            </template>
        </XTabs>

        <DeleteProjectDialog
            v-model:open="deleting"
            :project
            :counts="{
                milestones: project.milestones.total,
                events: project.events,
            }"
            :keep-days="project.keepDays"
        />
    </div>
</template>
