<script setup lang="ts">
import {
    Archive,
    Calendar,
    CircleDot,
    Kanban,
    List,
    Search,
    SortAscending,
    Tag,
    Trash,
} from '@dunarc/icons';
import { router } from '@inertiajs/vue3';
import { computed, onBeforeUnmount, ref, watch } from 'vue';
import { XAvatar } from '@/components/x/avatar';
// @kit teams
import { XAvatarGroup } from '@/components/x/avatar';
// @end
import { XBadge } from '@/components/x/badge';
import { XButton } from '@/components/x/button';
import { useXConfirm } from '@/components/x/confirm';
import { XDatePicker, type XDateValue } from '@/components/x/date-picker';
import {
    XDropdownMenu,
    XDropdownMenuCheckbox,
    XDropdownMenuItem,
    XDropdownMenuLabel,
    XDropdownMenuRadio,
    XDropdownMenuSeparator,
} from '@/components/x/dropdown-menu';
import { XFilterChips } from '@/components/x/filter-chips';
import { XInput } from '@/components/x/input';
import {
    XKanban,
    type XKanbanColumn,
    type XKanbanMove,
} from '@/components/x/kanban';
import { XProgress } from '@/components/x/progress';
import { XSelectButton } from '@/components/x/select-button';
import { XSelectionBarAction } from '@/components/x/selection-bar';
import { XStatusBadge } from '@/components/x/status-badge';
import {
    useXTable,
    XTable,
    XTableRowMenu,
    type XTableFilter,
    type XTableQuery,
} from '@/components/x/table';
import { useNewProject } from '@/composables/useNewProject';
import {
    archive,
    bulk,
    duplicate,
    edit,
    index,
    show,
    status as setStatus,
    unarchive,
} from '@/routes/projects';
import type {
    ProjectRow,
    ProjectsIndexProps,
    ProjectStage,
} from '@/types/projects';
import DeleteProjectDialog from './DeleteProjectDialog.vue';
import { statusDot } from './status';

/*
 * The toolbar, then the list or the board. The page keys it by view, so a saved view starts with its own filters.
 * Search, filters, order and page live in the address, read by app/Support/ProjectList.php.
 */
const props =
    defineProps<
        Pick<
            ProjectsIndexProps,
            'query' | 'projects' | 'board' | 'areas' | 'statuses' | 'keepDays'
        >
    >();

const confirm = useXConfirm();
const newProject = useNewProject();

const archived = computed(() => props.query.view === 'archived');

const filters: XTableFilter<ProjectRow>[] = [
    {
        key: 'status',
        label: 'Status',
        icon: CircleDot,
        type: 'multiselect',
        options: props.statuses.map((option) => ({
            value: option.value,
            label: option.label,
            color: statusDot(option.value),
        })),
    },
    {
        key: 'area',
        label: 'Area',
        icon: Tag,
        type: 'multiselect',
        options: props.areas.map((area) => ({
            value: area,
            label: area,
        })),
    },
    {
        key: 'due',
        label: 'Due',
        icon: Calendar,
        type: 'date',
        presets: ['today', 'this-week', 'this-month', 'custom'],
    },
];

const table = useXTable<ProjectRow>({
    id: 'projects',
    columns: [
        {
            key: 'name',
            label: 'Project',
            width: '34%',
            hideable: false,
        },
        {
            key: 'status',
            label: 'Status',
            width: '14%',
        },
        {
            key: 'owner',
            label: 'Owner',
            width: '18%',
        },
        // @kit teams
        {
            key: 'members',
            label: 'Team',
            width: '12%',
        },
        // @end
        {
            key: 'due',
            label: 'Due',
            width: '13%',
        },
        {
            key: 'progress',
            label: 'Progress',
            width: '15%',
        },
    ].map((column) => ({
        ...column,
        hideable: false,
    })),
    filters,
    search: false,
    selectable: true,
    rowHref: (row) => show({ project: row.key }).url,
    query: props.query,
    onQuery: (query, visit) => load(query, visit),
});

/** The view and the List or Board choice ride along with what the table asks for. */
function load(
    query: XTableQuery,
    visit: Partial<Parameters<typeof router.get>[2]> = {},
    mode = props.query.mode,
): void {
    router.get(
        index().url,
        {
            ...query,
            ...(props.query.view !== 'all' && { view: props.query.view }),
            ...(mode === 'board' && { mode }),
        },
        {
            preserveState: true,
            preserveScroll: true,
            replace: true,
            only: ['projects', 'board', 'query', 'saveable'],
            ...visit,
        },
    );
}

// The search waits for a pause in typing.
const typed = ref(props.query.search);
let timer: ReturnType<typeof setTimeout> | undefined;

function onSearch(value: string | number | null): void {
    typed.value = String(value ?? '');
    clearTimeout(timer);
    timer = setTimeout(() => table.setSearch(typed.value), 300);
}

onBeforeUnmount(() => clearTimeout(timer));

const sorts = [
    {
        value: 'due',
        label: 'Due date',
        direction: 'asc',
    },
    {
        value: 'name',
        label: 'Name',
        direction: 'asc',
    },
    {
        value: 'updated',
        label: 'Last updated',
        direction: 'desc',
    },
    {
        value: 'created',
        label: 'Newest',
        direction: 'desc',
    },
] as const;

const sort = computed({
    get: () => table.sort?.key ?? 'due',
    set: (key: string) =>
        table.setSort({
            key,
            direction:
                sorts.find((option) => option.value === key)?.direction ??
                'asc',
        }),
});
const sortLabel = computed(
    () => sorts.find((option) => option.value === sort.value)?.label,
);
const reversed = computed({
    get: () =>
        table.sort?.direction !==
        (sorts.find((option) => option.value === sort.value)?.direction ??
            'asc'),
    set: () =>
        table.setSort({
            key: sort.value,
            direction: table.sort?.direction === 'asc' ? 'desc' : 'asc',
        }),
});

const mode = computed({
    get: () => props.query.mode,
    set: (value) => load(table.query(), {}, value),
});
const modes = [
    {
        value: 'list',
        label: 'List',
        icon: List,
    },
    {
        value: 'board',
        label: 'Board',
        icon: Kanban,
    },
];

/* The board: a column per status. Moving a card sets its status. */
const columns = computed<XKanbanColumn[]>(() =>
    props.statuses.map((option) => ({
        id: option.value,
        label: option.label,
        color: statusDot(option.value),
    })),
);

type Card = ProjectRow & { column: ProjectStage };

const cards = ref<Card[]>([]);

watch(
    () => props.board,
    (rows) =>
        (cards.value = (rows ?? []).map((row) => ({
            ...row,
            column: row.stage,
        }))),
    { immediate: true },
);

function move({ card, to }: XKanbanMove<Card>): void {
    router.patch(
        setStatus({ project: card.key }).url,
        { status: to },
        {
            preserveScroll: true,
            preserveState: true,
        },
    );
}

/* One project, from a row's menu. */
const deleting = ref<ProjectRow | null>(null);
const deleteOpen = ref(false);

function askDelete(row: ProjectRow): void {
    deleting.value = row;
    deleteOpen.value = true;
}

function post(url: string): void {
    router.post(url, {}, { preserveScroll: true });
}

/* Many projects, from the selection bar. */
function bulkAction(
    action: string,
    fields: Record<string, unknown> = {},
): void {
    router.post(
        bulk().url,
        {
            ids: table.selectedIds,
            action,
            ...fields,
        },
        {
            preserveScroll: true,
            onSuccess: () => table.clearSelection(),
        },
    );
}

const bulkDue = ref<XDateValue>(null);

watch(bulkDue, (day) => {
    if (typeof day === 'string') {
        bulkAction('due', { due_on: day });
        bulkDue.value = null;
    }
});

async function bulkDelete(): Promise<void> {
    const count = table.selectedIds.length;
    const sure = await confirm.require({
        title: count === 1 ? 'Delete 1 project?' : `Delete ${count} projects?`,
        description: `They go with everything in them. You can undo it straight away, and restore each one for ${props.keepDays} days after that.`,
        icon: Trash,
        confirmLabel: count === 1 ? 'Delete project' : 'Delete projects',
    });

    if (sure) {
        bulkAction('delete');
    }
}
</script>

<template>
    <div class="flex flex-col gap-4.5">
        <div class="flex flex-wrap items-center gap-2">
            <div class="w-full sm:w-60">
                <XInput
                    :model-value="typed"
                    type="search"
                    size="sm"
                    aria-label="Filter projects"
                    placeholder="Filter projects"
                    @update:model-value="onSearch"
                >
                    <template #leading><Search /></template>
                </XInput>
            </div>
            <XFilterChips
                :filters="table.filters"
                :model-value="table.filterValues"
                label="Filters for projects"
                class="min-w-0"
                @update:model-value="table.setFilters"
            />
            <div class="ml-auto flex items-center gap-2">
                <XDropdownMenu>
                    <template #trigger>
                        <XButton
                            size="sm"
                            severity="secondary"
                            scheme="outline"
                            :aria-label="`Sort by ${sortLabel}`"
                        >
                            <SortAscending class="size-4" />
                            {{ sortLabel }}
                        </XButton>
                    </template>
                    <XDropdownMenuLabel>Sort by</XDropdownMenuLabel>
                    <XDropdownMenuRadio
                        v-model="sort"
                        :options="[...sorts]"
                        label="Sort by"
                    />
                    <XDropdownMenuSeparator />
                    <XDropdownMenuCheckbox v-model="reversed">
                        Reverse the order
                    </XDropdownMenuCheckbox>
                </XDropdownMenu>
                <XSelectButton
                    v-model="mode"
                    :options="modes"
                    size="sm"
                    aria-label="View as"
                />
            </div>
        </div>

        <XTable
            v-if="query.mode === 'list' && projects"
            :table
            :rows="projects.data"
            :meta="projects.meta"
            item-label="projects"
            selection-bar
            hide-toolbar
            :empty-title="
                archived ? 'Nothing archived' : 'No projects in this view'
            "
            :empty-description="
                archived
                    ? 'Projects you archive wait here, and come back with Unarchive.'
                    : undefined
            "
        >
            <template #cell-name="{ row }">
                <span class="flex items-center gap-2.75">
                    <XAvatar
                        :name="row.name"
                        shape="square"
                        size="sm"
                        :color="row.colour"
                        decorative
                    />
                    <span class="flex min-w-0 flex-col gap-0.5">
                        <span class="truncate font-medium">{{ row.name }}</span>
                        <span
                            class="flex items-center gap-1.5 font-mono text-xs text-muted-foreground"
                        >
                            {{ row.key
                            }}<template v-if="row.area">
                                · {{ row.area }}</template
                            >
                            <XBadge
                                v-if="row.demo"
                                tone="info"
                                class="px-1.5 py-0 font-sans text-[0.6875rem]"
                                >Demo</XBadge
                            >
                        </span>
                    </span>
                </span>
            </template>
            <template #cell-status="{ row }">
                <XStatusBadge :status="row.status" size="sm" />
            </template>
            <template #cell-owner="{ row }">
                <span class="flex items-center gap-2.25">
                    <XAvatar
                        :name="row.owner.name"
                        :src="row.owner.avatar"
                        size="xs"
                        decorative
                    />
                    <span class="truncate">{{ row.owner.name }}</span>
                </span>
            </template>
            <!-- @kit teams -->
            <template #cell-members="{ row }">
                <XAvatarGroup
                    v-if="row.members.length"
                    :people="
                        row.members.map((member) => ({
                            name: member.name,
                            src: member.avatar,
                        }))
                    "
                    :max="3"
                    size="xs"
                />
                <span v-else class="text-muted-foreground">—</span>
            </template>
            <!-- @end -->
            <template #cell-due="{ row }">
                <span class="flex flex-col gap-0.5">
                    <span
                        :class="[
                            'font-mono text-[0.8125rem]',
                            row.late && 'text-destructive-ink',
                        ]"
                        >{{ row.due ?? '—' }}</span
                    >
                    <span
                        v-if="row.dueNote"
                        :class="[
                            'text-xs',
                            row.late
                                ? 'text-destructive-ink'
                                : 'text-muted-foreground',
                        ]"
                        >{{ row.dueNote }}</span
                    >
                </span>
            </template>
            <template #cell-progress="{ row }">
                <span class="flex items-center gap-2">
                    <XProgress
                        :value="row.progress"
                        size="sm"
                        :tone="row.stage === 'done' ? 'success' : 'primary'"
                        :label="`${row.name}, done`"
                        class="flex-1"
                    />
                    <span
                        class="w-9 text-right font-mono text-xs text-muted-foreground"
                        >{{ row.progress }}%</span
                    >
                </span>
            </template>

            <template #row-actions="{ row }">
                <XTableRowMenu :label="`Actions for ${row.name}`">
                    <XDropdownMenuItem :href="edit({ project: row.key }).url">
                        Edit
                    </XDropdownMenuItem>
                    <XDropdownMenuItem
                        @select="post(duplicate({ project: row.key }).url)"
                    >
                        Duplicate
                    </XDropdownMenuItem>
                    <XDropdownMenuItem
                        v-if="row.archived"
                        @select="
                            router.delete(unarchive({ project: row.key }).url, {
                                preserveScroll: true,
                            })
                        "
                    >
                        Unarchive
                    </XDropdownMenuItem>
                    <XDropdownMenuItem
                        v-else
                        @select="post(archive({ project: row.key }).url)"
                    >
                        Archive
                    </XDropdownMenuItem>
                    <XDropdownMenuSeparator />
                    <XDropdownMenuItem danger @select="askDelete(row)">
                        Delete…
                    </XDropdownMenuItem>
                </XTableRowMenu>
            </template>

            <template #mobile-card="{ row }">
                <span class="flex flex-col gap-3 py-1">
                    <span class="flex items-center gap-3">
                        <XAvatar
                            :name="row.name"
                            shape="square"
                            size="md"
                            :color="row.colour"
                            class="size-9"
                            decorative
                        />
                        <span class="flex min-w-0 flex-1 flex-col gap-0.5">
                            <span class="truncate font-medium">{{
                                row.name
                            }}</span>
                            <span
                                class="truncate font-mono text-xs text-muted-foreground"
                                >{{ row.key }} · {{ row.owner.name }}</span
                            >
                        </span>
                        <XStatusBadge :status="row.status" size="sm" />
                    </span>
                    <span class="flex items-center gap-2.5">
                        <XProgress
                            :value="row.progress"
                            size="sm"
                            :label="`${row.name}, done`"
                            class="flex-1"
                        />
                        <span class="font-mono text-xs text-muted-foreground"
                            >{{ row.progress }}%</span
                        >
                        <span class="h-3.5 w-px bg-border" aria-hidden="true" />
                        <span
                            :class="[
                                'font-mono text-xs',
                                row.late && 'text-destructive-ink',
                            ]"
                            >{{ row.due ?? 'No date' }}</span
                        >
                    </span>
                </span>
            </template>

            <template #bulk-actions>
                <XDropdownMenu side="top">
                    <template #trigger>
                        <XSelectionBarAction :icon="CircleDot"
                            >Status</XSelectionBarAction
                        >
                    </template>
                    <XDropdownMenuItem
                        v-for="option in statuses"
                        :key="option.value"
                        @select="bulkAction('status', { status: option.value })"
                    >
                        <span
                            class="size-1.75 rounded-full"
                            :style="{ background: statusDot(option.value) }"
                        />
                        {{ option.label }}
                    </XDropdownMenuItem>
                </XDropdownMenu>
                <XDatePicker
                    v-model="bulkDue"
                    :presets="['next-friday', 'in-2-weeks', 'end-of-month']"
                >
                    <template #trigger>
                        <XSelectionBarAction :icon="Calendar"
                            >Due date</XSelectionBarAction
                        >
                    </template>
                </XDatePicker>
                <XSelectionBarAction
                    v-if="archived"
                    :icon="Archive"
                    @click="bulkAction('unarchive')"
                    >Unarchive</XSelectionBarAction
                >
                <XSelectionBarAction
                    v-else
                    :icon="Archive"
                    @click="bulkAction('archive')"
                    >Archive</XSelectionBarAction
                >
                <XSelectionBarAction :icon="Trash" danger @click="bulkDelete"
                    >Delete</XSelectionBarAction
                >
            </template>
        </XTable>

        <XKanban
            v-else-if="query.mode === 'board'"
            v-model="cards"
            :columns
            label="Projects by status"
            :column-width="250"
            :addable="!archived"
            :can-move="({ from, to }) => from !== to"
            :disabled="archived"
            @move="move"
            @open="router.visit(show({ project: $event.key }).url)"
            @add="newProject.start($event.id as ProjectStage)"
        >
            <template #card="{ card }">
                <span class="flex flex-col gap-3 text-left">
                    <span class="flex items-center gap-2.5">
                        <XAvatar
                            :name="card.name"
                            shape="square"
                            size="xs"
                            :color="card.colour"
                            class="size-7"
                            decorative
                        />
                        <span class="font-mono text-xs text-muted-foreground">{{
                            card.key
                        }}</span>
                        <span
                            v-if="card.area"
                            class="ml-auto truncate text-xs text-muted-foreground"
                            >{{ card.area }}</span
                        >
                    </span>
                    <span class="text-[0.9375rem]/snug font-medium">{{
                        card.name
                    }}</span>
                    <span class="flex items-center gap-2">
                        <XProgress
                            :value="card.progress"
                            size="sm"
                            :tone="
                                card.stage === 'done' ? 'success' : 'primary'
                            "
                            :label="`${card.name}, done`"
                            class="flex-1"
                        />
                        <span class="font-mono text-xs text-muted-foreground"
                            >{{ card.progress }}%</span
                        >
                    </span>
                    <span class="flex items-center justify-between">
                        <span
                            :class="[
                                'inline-flex h-6 items-center gap-1.5 rounded-md bg-muted px-2 text-xs',
                                card.late && 'text-destructive-ink',
                            ]"
                        >
                            <Calendar class="size-3" />
                            {{ card.due ?? 'No date' }}
                        </span>
                        <XAvatar
                            :name="card.owner.name"
                            :src="card.owner.avatar"
                            size="xs"
                            class="size-5.5 text-[0.5625rem]"
                            decorative
                        />
                    </span>
                </span>
            </template>
            <template #empty>
                <span class="px-1 text-[0.8125rem] text-muted-foreground"
                    >Nothing here yet</span
                >
            </template>
        </XKanban>

        <DeleteProjectDialog
            v-if="deleting"
            v-model:open="deleteOpen"
            :project="deleting"
            :keep-days="keepDays"
            stay
        />
    </div>
</template>
