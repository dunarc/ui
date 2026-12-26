<script setup lang="ts">
import { Head, Link, router } from '@inertiajs/vue3';
import { computed, ref } from 'vue';
import ActivityWeek from '@/components/activity/ActivityWeek.vue';
import ShowOlder from '@/components/activity/ShowOlder.vue';
// @kit dashboard-layout:sidebar
import PageTitle from '@/components/PageTitle.vue';
// @end
import { XActivityFeed } from '@/components/x/activity-feed';
import type { XActivity } from '@/components/x/activity-feed';
import { XButton } from '@/components/x/button';
import { XFilterChips } from '@/components/x/filter-chips';
import type { XFilter, XFilterValues } from '@/components/x/filter-chips';
import { useMediaQuery } from '@/components/x/lib/media';
import { XProgress } from '@/components/x/progress';
import { XSelectButton } from '@/components/x/select-button';
import { XTabs } from '@/components/x/tabs';
import { activity } from '@/routes';
import { activity as projectActivity, show } from '@/routes/projects';
import type { ActivityPageProps, WorkspaceActivity } from '@/types/activity';

// @kit dashboard-layout:floating
defineOptions({
    layout: {
        title: 'Activity',
        summary: 'What happened across your projects, newest first.',
    },
});
// @else
// + defineOptions({ layout: { title: 'Activity' } });
// @end

/* Everything that happened across the projects. app/Support/ActivityList.php reads the view and filters from the address. */
const props = defineProps<ActivityPageProps>();

const wide = useMediaQuery('(min-width: 48rem)');
const busy = ref(false);

type Query = {
    view?: string;
    filters?: XFilterValues;
    shown?: number;
};

function visit(query: Query): void {
    const filters = query.filters ?? props.filters;
    const view = query.view ?? props.view;

    router.get(
        activity().url,
        {
            view: view === 'everything' ? undefined : view,
            type: filters.type ?? undefined,
            when: filters.when ?? undefined,
            project: filters.project ?? undefined,
            person: filters.person ?? undefined,
            shown: query.shown,
        },
        {
            preserveScroll: true,
            preserveState: true,
            replace: true,
            onStart: () => (busy.value = query.shown !== undefined),
            onFinish: () => (busy.value = false),
        },
    );
}

const view = computed({
    get: () => props.view,
    set: (value: string) => visit({ view: value }),
});

const views = computed(() => [
    {
        value: 'everything',
        label: 'Everything',
        count: props.views.everything,
    },
    {
        value: 'mentions',
        label: 'Mentions of you',
        count: props.views.mentions,
        countTone: props.views.mentions ? ('primary' as const) : undefined,
    },
    {
        value: 'mine',
        label: 'Your own',
        count: props.views.mine,
    },
]);

// The same views, shorter, as segments on phones.
const segments = computed(() => [
    { value: 'everything', label: 'All' },
    {
        value: 'mentions',
        label: 'Mentions',
        count: props.views.mentions || undefined,
    },
    { value: 'mine', label: 'Yours' },
]);

const filters = computed<XFilter[]>(() => [
    {
        key: 'type',
        label: 'Type',
        type: 'multiselect',
        options: props.options.types,
    },
    {
        key: 'when',
        label: 'When',
        type: 'select',
        options: props.options.periods,
    },
    {
        key: 'project',
        label: 'Project',
        type: 'multiselect',
        options: props.options.projects,
    },
    {
        key: 'person',
        label: 'Person',
        type: 'multiselect',
        options: props.options.people,
    },
]);

const chosen = computed<XFilterValues>({
    get: () =>
        Object.fromEntries(
            Object.entries(props.filters).filter(([, value]) =>
                Array.isArray(value) ? value.length > 0 : value !== null,
            ),
        ),
    set: (value: XFilterValues) => visit({ filters: value }),
});

// On phones each line names its project underneath, so the sentence leaves it out.
function compact(item: WorkspaceActivity): XActivity {
    return {
        ...item,
        action: item.short ?? item.action,
        context: {
            label: item.project.name,
            href: show({ project: item.project.key }).url,
            color: item.project.colour,
        },
    };
}

const items = computed<XActivity[]>(() =>
    wide.value ? props.items : props.items.map(compact),
);

function showOlder(): void {
    visit({ shown: props.meta.shown + 20 });
}

const emptyText = computed(() => {
    if (Object.keys(chosen.value).length) {
        return 'Nothing matches these filters. Try a longer time or fewer filters.';
    }

    if (props.view === 'mentions') {
        return 'No one has mentioned you yet. When someone types @ and your name in a comment, it shows here.';
    }

    return props.view === 'mine'
        ? 'Nothing from you yet. Your comments, changes and files show here.'
        : 'Nothing has happened yet. Comments, changes and files from every project show here.';
});
</script>

<template>
    <Head title="Activity" />

    <div class="mx-auto flex w-full max-w-330 flex-col gap-4.5 md:px-2 md:py-4">
        <!-- @kit dashboard-layout:sidebar -->
        <PageTitle
            title="Activity"
            summary="What happened across your projects, newest first."
            brief
        />

        <!-- @end -->
        <XSelectButton
            v-model="view"
            :options="segments"
            aria-label="Show"
            block
            class="md:hidden"
        />

        <XTabs
            v-model="view"
            :items="views"
            variant="underline"
            label="Activity views"
            list-class="hidden md:flex"
        >
            <template v-for="tab in views" :key="tab.value" #[tab.value]>
                <div class="flex flex-col gap-4.5">
                    <div class="flex flex-wrap items-center gap-2">
                        <XFilterChips
                            v-model="chosen"
                            :filters
                            label="Filter the activity"
                        />
                        <span
                            class="ms-auto hidden text-[0.8125rem] text-muted-foreground lg:block"
                        >
                            Project, person, type and date
                        </span>
                    </div>

                    <div class="flex flex-wrap items-start gap-4.5">
                        <div
                            class="flex min-w-0 flex-[2_1_35rem] flex-col gap-4"
                        >
                            <section
                                class="rounded-card md:border md:border-card-border md:bg-card md:px-5 md:pt-4.5 md:pb-5"
                            >
                                <XActivityFeed
                                    :items
                                    :empty-text
                                    :variant="wide ? 'timeline' : 'compact'"
                                    label="What happened across your projects"
                                    group-by-day
                                >
                                    <template #actions="{ item }">
                                        <template v-if="item.highlight && wide">
                                            <XButton
                                                as-child
                                                size="sm"
                                                severity="neutral"
                                                scheme="outline"
                                            >
                                                <Link
                                                    :href="
                                                        projectActivity({
                                                            project: (
                                                                item as WorkspaceActivity
                                                            ).project.key,
                                                        }).url
                                                    "
                                                >
                                                    Reply
                                                </Link>
                                            </XButton>
                                            <XButton
                                                as-child
                                                size="sm"
                                                severity="neutral"
                                                scheme="ghost"
                                            >
                                                <Link
                                                    :href="
                                                        show({
                                                            project: (
                                                                item as WorkspaceActivity
                                                            ).project.key,
                                                        }).url
                                                    "
                                                >
                                                    Open the project
                                                </Link>
                                            </XButton>
                                        </template>
                                    </template>
                                </XActivityFeed>
                            </section>
                            <ShowOlder
                                :shown="items.length"
                                :total="meta.total"
                                :busy
                                @more="showOlder"
                            />
                        </div>

                        <aside
                            class="hidden min-w-0 flex-[1_1_18.75rem] flex-col gap-4 md:flex"
                            aria-label="This week across your projects"
                        >
                            <ActivityWeek :week done-label="Projects done" />
                            <section
                                v-if="busiest.length"
                                class="flex flex-col gap-3.5 rounded-card border border-card-border bg-card p-4"
                                aria-labelledby="busiest-title"
                            >
                                <h2
                                    id="busiest-title"
                                    class="text-[0.8125rem] font-medium text-muted-foreground"
                                >
                                    Busiest projects
                                </h2>
                                <ul class="flex flex-col gap-3.5">
                                    <li
                                        v-for="project in busiest"
                                        :key="project.key"
                                        class="flex flex-col gap-1.75"
                                    >
                                        <span
                                            class="flex items-center gap-2 text-sm"
                                        >
                                            <span
                                                class="size-2.25 shrink-0 rounded-[0.1875rem]"
                                                :style="{
                                                    background: project.colour,
                                                }"
                                                aria-hidden="true"
                                            />
                                            <Link
                                                :href="
                                                    show({
                                                        project: project.key,
                                                    }).url
                                                "
                                                class="min-w-0 flex-1 truncate hover:underline"
                                                >{{ project.name }}</Link
                                            >
                                            <span
                                                class="font-mono text-xs text-muted-foreground tabular-nums"
                                                >{{ project.count }}</span
                                            >
                                        </span>
                                        <XProgress
                                            :value="project.count"
                                            :max="busiest[0]?.count ?? 1"
                                            :color="project.colour"
                                            size="sm"
                                            :label="`${project.name}, ${project.count} lines this week`"
                                        />
                                    </li>
                                </ul>
                            </section>
                        </aside>
                    </div>
                </div>
            </template>
        </XTabs>
    </div>
</template>
