<script setup lang="ts">
import {
    ArrowLeft,
    ArrowRight,
    Check,
    CircleCheck,
    Close,
    Download,
    TriangleAlert,
    Undo,
} from '@dunarc/icons';
import { Head, Link, router, setLayoutProps, useForm } from '@inertiajs/vue3';
import { computed, ref, watch } from 'vue';
import { XButton } from '@/components/x/button';
import { XFilePicker, formatFileSize } from '@/components/x/file-picker';
import { XInput } from '@/components/x/input';
import { XKpiTile } from '@/components/x/kpi-tile';
import { XSelect } from '@/components/x/select';
import { XSimpleTable } from '@/components/x/simple-table';
import { XStatusBadge } from '@/components/x/status-badge';
import { XTabs } from '@/components/x/tabs';
import { XWizardSteps } from '@/components/x/wizard';
import type { XWizardStep } from '@/components/x/wizard';
import {
    importMethod as importPage,
    index,
    show as projectPage,
} from '@/routes/projects';
import {
    destroy,
    leftOut,
    rows as fixRow,
    run,
    show,
    store,
    template as templateCsv,
    undo,
    update,
} from '@/routes/projects/import';
import type {
    ImportField,
    ImportProblem,
    ImportProps,
    ImportStep,
} from '@/types/imports';
import type { ProjectStage } from '@/types/projects';

/* Import projects from a CSV file: upload, match columns, preview, done. Each step is its own address. */
const props = defineProps<ImportProps>();

setLayoutProps({
    title: 'Import',
    trail: [{ title: 'Projects', href: index().url }],
});

const steps: XWizardStep[] = [
    { value: 'upload', title: 'Upload' },
    { value: 'match', title: 'Match columns' },
    { value: 'preview', title: 'Preview' },
    { value: 'done', title: 'Done' },
];

function go(step: ImportStep): void {
    if (props.import) {
        router.visit(
            show({ import: props.import.id }, { query: { step } }).url,
        );
    }
}

const plural = (count: number, word: string) =>
    `${count.toLocaleString()} ${count === 1 ? word : `${word}s`}`;

/** The import, by a name the template can use: `import` is a word JavaScript keeps for itself. */
const data = computed(() => props.import);

// ---- Upload

const upload = useForm({ file: null as File | null });

function pick(files: File[]): void {
    upload.file = files[0] ?? null;

    if (upload.file) {
        upload.post(store().url, { onFinish: () => upload.reset() });
    }
}

const readFile = computed(() => {
    if (!props.import) {
        return [];
    }

    const { id, fileName, fileSize, rowCount, columnCount } = props.import;

    return [
        {
            id,
            name: fileName,
            meta: `${formatFileSize(fileSize)} · ${plural(rowCount, 'row')} · ${plural(columnCount, 'column')}`,
            status: 'Read',
            removable: true,
        },
    ];
});

function startAgain(): void {
    if (props.import) {
        router.delete(destroy({ import: props.import.id }).url);
    }
}

const templateColumns = [
    {
        key: 'column',
        label: 'Column',
        class: 'w-[34%]',
    },
    {
        key: 'needed',
        label: 'Needed',
        class: 'w-[18%]',
    },
    {
        key: 'example',
        label: 'Example',
    },
];

// ---- Match columns

const columns = computed(() => props.import?.columns ?? []);

const match = useForm({
    mapping: columns.value.map((column) => column.field ?? '') as string[],
    statuses: Object.fromEntries(
        columns.value
            .find((column) => column.field === 'status')
            ?.values?.map((item) => [item.value, item.status]) ?? [],
    ) as Record<string, ProjectStage>,
    date_format: props.import?.dateFormat ?? 'dmy',
});

const fieldOptions = computed(() => [
    ...props.fields,
    { value: '', label: 'Leave it out' },
]);

/** A field takes one column, so picking it for one column leaves out the column that had it. */
function setField(column: number, field: string): void {
    match.mapping = match.mapping.map((current, at) => {
        if (at === column) {
            return field;
        }

        return field !== '' && current === field ? '' : current;
    });
}

const statusColumn = computed(() => {
    const at = match.mapping.indexOf('status');

    return at === -1 ? null : (columns.value[at] ?? null);
});

// The status column's values start with the server's guesses, and keep what was picked.
watch(
    statusColumn,
    (column) => {
        column?.values?.forEach((item) => {
            match.statuses[item.value] ??= item.status;
        });
    },
    { immediate: true },
);

const statusOptions = computed(() =>
    props.statuses.map((status) => ({
        value: status.value,
        label: status.label,
    })),
);

function statusFor(value: unknown) {
    return (
        props.statuses.find((status) => status.value === value) ??
        props.statuses[0]!
    );
}

function stateOf(at: number): string {
    const field = match.mapping[at];

    if (!field) {
        return 'Left out';
    }

    const values = columns.value[at]?.values?.length ?? 0;

    return field === 'status' && values > 0
        ? `${plural(values, 'value')} to match below`
        : 'Matched';
}

const leftOutColumns = computed(() =>
    columns.value.filter((_, at) => !match.mapping[at]),
);
const hasName = computed(() => match.mapping.includes('name'));

function joinNames(names: string[]): string {
    return names.length > 1
        ? `${names.slice(0, -1).join(', ')} and ${names.at(-1)}`
        : (names[0] ?? '');
}

const matchRows = computed(() =>
    columns.value.map((column) => ({
        ...column,
        id: column.index,
    })),
);

const matchColumns = [
    {
        key: 'name',
        label: 'Column in your file',
        class: 'w-[20%]',
    },
    {
        key: 'samples',
        label: 'First values',
        class: 'w-[34%]',
    },
    {
        key: 'field',
        label: 'Imports as',
        class: 'w-[28%]',
    },
    {
        key: 'state',
        label: 'State',
        class: 'w-[18%] [&:is(th)]:text-[0px]',
    },
];

function saveMatch(): void {
    if (!props.import) {
        return;
    }

    match
        .transform((fields) => ({
            ...fields,
            mapping: fields.mapping.map((field) => field || null),
        }))
        .put(update({ import: props.import.id }).url);
}

// ---- Preview

const preview = computed(() => props.import?.preview ?? null);
const rowsTab = ref<'all' | 'ready' | 'problems'>('all');

const rowTabs = computed(() => [
    {
        value: 'all',
        label: 'All rows',
        count: preview.value?.total,
    },
    {
        value: 'ready',
        label: 'Ready',
        count: preview.value?.ready,
    },
    {
        value: 'problems',
        label: 'Problems',
        count: preview.value?.problems,
    },
]);

const previewColumns = [
    {
        key: 'number',
        label: 'Row',
        class: 'w-[7%] font-mono text-xs text-muted-foreground',
    },
    {
        key: 'name',
        label: 'Name',
        class: 'w-[25%]',
    },
    {
        key: 'status',
        label: 'Status',
        class: 'w-[14%]',
    },
    {
        key: 'area',
        label: 'Area',
        class: 'w-[13%] text-muted-foreground',
    },
    {
        key: 'starts',
        label: 'Start',
        class: 'w-[17%] font-mono text-[0.8125rem]',
    },
    {
        key: 'due',
        label: 'Due',
        class: 'w-[17%] font-mono text-[0.8125rem]',
    },
    {
        key: 'mark',
        label: 'State',
        class: 'w-[7%] [&:is(th)]:text-[0px]',
    },
];

const shownRows = computed(() =>
    rowsTab.value === 'ready'
        ? (preview.value?.readyRows ?? [])
        : (preview.value?.rows ?? []),
);

const shownOf = computed(() => {
    const total =
        rowsTab.value === 'ready'
            ? (preview.value?.ready ?? 0)
            : (preview.value?.total ?? 0);

    return shownRows.value.length < total
        ? `The first ${shownRows.value.length} of ${plural(total, 'row')}, as they will look in your list.`
        : `${total === 1 ? 'The row' : `All ${total} rows`}, as they will look in your list.`;
});

const visit = {
    preserveScroll: true,
    preserveState: true,
};
const fixes = ref<Record<number, string>>({});

watch(
    () => preview.value?.troubled,
    (troubled) => {
        fixes.value = Object.fromEntries(
            (troubled ?? []).map((row) => [row.number, row.value]),
        );
    },
    { immediate: true },
);

function saveFix(row: ImportProblem): void {
    const value = fixes.value[row.number] ?? '';

    if (props.import && value !== row.value) {
        router.patch(
            fixRow({ import: props.import.id }).url,
            {
                row: row.number,
                field: row.field,
                value,
            },
            visit,
        );
    }
}

function leave(row: ImportProblem, skip: boolean): void {
    if (props.import) {
        router.patch(
            fixRow({ import: props.import.id }).url,
            {
                row: row.number,
                skip,
            },
            visit,
        );
    }
}

const importing = ref(false);

function startImport(): void {
    if (props.import) {
        router.post(
            run({ import: props.import.id }).url,
            {},
            {
                onStart: () => (importing.value = true),
                onFinish: () => (importing.value = false),
            },
        );
    }
}

const leftOutNote = computed(() => {
    const count = preview.value?.leftOut ?? 0;

    if (count === 0) {
        return null;
    }

    const fixable = preview.value?.problems ?? 0;

    return fixable > 0
        ? `${plural(count, 'row')} will be left out unless you fix ${count === 1 ? 'it' : 'them'}.`
        : `${plural(count, 'row')} will be left out.`;
});

// ---- Done

const done = computed(() => props.import?.done ?? null);

function undoImport(): void {
    if (props.import) {
        router.delete(undo({ import: props.import.id }).url);
    }
}

const isField = (row: { problem: ImportField | null }, field: ImportField) =>
    row.problem === field;
</script>

<template>
    <Head title="Import projects" />

    <div class="mx-auto flex w-full max-w-330 flex-col gap-5.5 md:px-2 md:py-3">
        <section class="flex flex-wrap items-end gap-4">
            <div class="flex min-w-0 flex-[1_1_22rem] flex-col gap-1.5">
                <h1
                    class="text-[2rem] leading-[1.1] font-semibold tracking-[-0.035em]"
                >
                    Import projects
                </h1>
                <p class="text-[0.9375rem] text-muted-foreground">
                    Bring projects in from a spreadsheet saved as a CSV file.
                </p>
            </div>
            <XButton as-child severity="primary" scheme="ghost">
                <a :href="templateCsv().url" download>
                    <Download class="size-4" />
                    Download the CSV template
                </a>
            </XButton>
        </section>

        <XWizardSteps
            :steps
            :current="step"
            :complete="step === 'done'"
            :clickable="!!data && step !== 'done'"
            @select="go($event.value as ImportStep)"
        />

        <!-- Upload -->
        <div
            v-if="step === 'upload'"
            class="flex flex-wrap items-start gap-4.5"
        >
            <section
                class="flex min-w-0 flex-[3_1_35rem] flex-col overflow-hidden rounded-card border border-card-border bg-card"
            >
                <div class="p-5">
                    <XFilePicker
                        :model-value="upload.file ? [upload.file] : []"
                        variant="large"
                        label="CSV file"
                        class="[&>label:first-child]:sr-only"
                        title="Drop your CSV file here"
                        :description="`Up to ${limits.mb} MB and ${limits.rows.toLocaleString()} rows. The first row names the columns.`"
                        accept=".csv,text/csv"
                        :multiple="false"
                        :max-size="limits.mb"
                        :progress="upload.progress?.percentage ?? null"
                        :existing="readFile"
                        :error="upload.errors.file"
                        :disabled="upload.processing"
                        @update:model-value="pick"
                        @remove-existing="startAgain"
                    />
                </div>
                <div
                    class="flex flex-wrap items-center gap-2.5 border-t border-border bg-background px-5 py-3.5"
                >
                    <XButton
                        v-if="data"
                        severity="neutral"
                        scheme="ghost"
                        @click="startAgain"
                    >
                        Cancel
                    </XButton>
                    <XButton v-else as-child severity="neutral" scheme="ghost">
                        <Link :href="index().url">Cancel</Link>
                    </XButton>
                    <XButton
                        class="ml-auto"
                        :disabled="!data"
                        @click="go('match')"
                    >
                        Continue
                    </XButton>
                </div>
            </section>

            <aside class="flex min-w-0 flex-[2_1_24rem] flex-col gap-4">
                <section
                    class="flex flex-col gap-3.5 rounded-card border border-card-border bg-card p-5"
                    aria-labelledby="template-title"
                >
                    <div class="flex flex-col gap-1">
                        <h2
                            id="template-title"
                            class="text-[0.9375rem] font-semibold"
                        >
                            Start from the template
                        </h2>
                        <p
                            class="text-[0.8125rem]/normal text-muted-foreground"
                        >
                            Its columns match ours, so nothing needs matching.
                            Other column names work too: you match them in the
                            next step.
                        </p>
                    </div>
                    <XSimpleTable
                        :columns="templateColumns"
                        :rows="template"
                        row-key="column"
                        label="Columns of the template"
                        class="rounded-xl border border-border"
                    >
                        <template #cell-column="{ row }">
                            <span class="font-mono text-xs">{{
                                row.column
                            }}</span>
                        </template>
                        <template #cell-needed="{ row }">
                            <span
                                :class="!row.needed && 'text-muted-foreground'"
                                >{{ row.needed ? 'Yes' : 'No' }}</span
                            >
                        </template>
                        <template #cell-example="{ row }">
                            <span class="text-muted-foreground">{{
                                row.example
                            }}</span>
                        </template>
                    </XSimpleTable>
                    <XButton
                        as-child
                        size="sm"
                        severity="secondary"
                        scheme="outline"
                        class="self-start"
                    >
                        <a :href="templateCsv().url" download>
                            <Download class="size-4" />
                            projects-template.csv
                        </a>
                    </XButton>
                </section>
                <section
                    class="flex flex-col gap-2 rounded-card border border-card-border bg-card p-4"
                    aria-labelledby="sheets-title"
                >
                    <h2
                        id="sheets-title"
                        class="text-[0.8125rem] font-medium text-muted-foreground"
                    >
                        From Excel, Google Sheets or Numbers
                    </h2>
                    <p class="text-[0.8125rem]/relaxed">
                        Save the sheet as CSV first: File, then Download or
                        Export, then CSV. Only the first sheet is read.
                    </p>
                </section>
            </aside>
        </div>

        <!-- Match columns -->
        <div
            v-else-if="step === 'match' && data"
            class="flex flex-wrap items-start gap-4.5"
        >
            <section
                class="flex min-w-0 flex-[3_1_40rem] flex-col overflow-hidden rounded-card border border-card-border bg-card"
                aria-labelledby="match-title"
            >
                <div class="flex flex-col gap-1 px-5 pt-4">
                    <h2 id="match-title" class="text-[0.9375rem] font-semibold">
                        Match your columns to project fields
                    </h2>
                    <p class="text-[0.8125rem] text-muted-foreground">
                        We matched what we could from the names. Change any that
                        are wrong, or leave a column out.
                    </p>
                </div>
                <XSimpleTable
                    :columns="matchColumns"
                    :rows="matchRows"
                    label="Columns in your file"
                    class="mt-2.5 rounded-none [&_table]:min-w-160"
                >
                    <template #cell-name="{ row }">
                        <span
                            :class="[
                                'font-medium',
                                !match.mapping[row.index] &&
                                    'text-muted-foreground',
                            ]"
                            >{{ row.name }}</span
                        >
                    </template>
                    <template #cell-samples="{ row }">
                        <span
                            class="line-clamp-1 text-[0.8125rem] text-muted-foreground"
                            >{{ row.samples || 'Empty' }}</span
                        >
                    </template>
                    <template #cell-field="{ row }">
                        <XSelect
                            :model-value="match.mapping[row.index] ?? ''"
                            :options="fieldOptions"
                            :aria-label="`What ${row.name} imports as`"
                            @update:model-value="
                                setField(row.index, String($event ?? ''))
                            "
                        />
                    </template>
                    <template #cell-state="{ row }">
                        <span
                            v-if="!match.mapping[row.index]"
                            class="text-[0.8125rem] text-muted-foreground"
                            >Left out</span
                        >
                        <span
                            v-else-if="stateOf(row.index) !== 'Matched'"
                            class="inline-flex items-center gap-1.5 text-[0.8125rem] text-warning-ink"
                        >
                            <TriangleAlert class="size-4 shrink-0" />
                            {{ stateOf(row.index) }}
                        </span>
                        <span
                            v-else
                            class="inline-flex items-center gap-1.5 text-[0.8125rem] text-success-ink"
                        >
                            <Check class="size-4 shrink-0" />
                            Matched
                        </span>
                    </template>
                </XSimpleTable>

                <div
                    v-if="statusColumn?.values?.length"
                    class="mx-5 mt-1 mb-4 flex flex-col gap-2.5 rounded-xl border border-border bg-background px-4 py-3.5"
                >
                    <div class="flex flex-col gap-1">
                        <span class="text-sm font-medium"
                            >{{ statusColumn.name }} has
                            {{
                                plural(
                                    statusColumn.values.length,
                                    'different value',
                                )
                            }}</span
                        >
                        <span class="text-[0.8125rem] text-muted-foreground"
                            >Pick the status each one becomes. Empty cells
                            become Planned.</span
                        >
                    </div>
                    <div
                        class="grid max-w-130 grid-cols-[minmax(0,1fr)_1.5rem_minmax(0,1.4fr)] items-center gap-x-2.5 gap-y-2"
                    >
                        <template
                            v-for="item in statusColumn.values"
                            :key="item.value"
                        >
                            <span class="truncate font-mono text-[0.8125rem]">{{
                                item.value
                            }}</span>
                            <ArrowRight
                                class="size-4 text-muted-foreground"
                                aria-hidden="true"
                            />
                            <XSelect
                                v-model="match.statuses[item.value]"
                                :options="statusOptions"
                                :aria-label="`Status for ${item.value}`"
                            >
                                <template #value="{ option }">
                                    <XStatusBadge
                                        :status="statusFor(option.value)"
                                        scheme="dot"
                                        size="sm"
                                    />
                                </template>
                            </XSelect>
                        </template>
                    </div>
                </div>

                <div
                    class="flex flex-wrap items-center gap-3 border-t border-border px-5 pt-3.5 pb-4.5"
                >
                    <span class="text-sm text-muted-foreground"
                        >Dates in your file are written as</span
                    >
                    <XSelect
                        v-model="match.date_format"
                        :options="formats"
                        aria-label="How dates in your file are written"
                        class="w-75 max-w-full"
                    />
                    <span
                        v-if="data.dateGuess"
                        class="text-xs text-muted-foreground"
                        >We guessed it from {{ data.dateGuess }}.</span
                    >
                </div>
                <p
                    v-if="match.errors.mapping"
                    role="alert"
                    class="px-5 pb-3 text-sm text-destructive-ink"
                >
                    {{ match.errors.mapping }}
                </p>
                <div
                    class="flex flex-wrap items-center gap-2.5 border-t border-border bg-background px-5 py-3.5"
                >
                    <XButton
                        severity="neutral"
                        scheme="ghost"
                        @click="go('upload')"
                    >
                        <ArrowLeft class="size-4" />
                        Back
                    </XButton>
                    <XButton
                        class="ml-auto"
                        :disabled="!hasName"
                        :loading="match.processing"
                        @click="saveMatch"
                    >
                        Continue
                    </XButton>
                </div>
            </section>

            <aside class="flex min-w-0 flex-[1_1_18rem] flex-col gap-4">
                <section
                    class="flex flex-col gap-3.5 rounded-card border border-card-border bg-card p-4"
                    aria-labelledby="summary-title"
                >
                    <h2
                        id="summary-title"
                        class="truncate text-[0.8125rem] font-medium text-muted-foreground"
                    >
                        {{ data.fileName }}
                    </h2>
                    <ul class="flex flex-col gap-3 text-sm">
                        <li class="flex items-start gap-2.5">
                            <Check
                                v-if="hasName"
                                class="mt-0.5 size-4 shrink-0 text-success-ink"
                            />
                            <TriangleAlert
                                v-else
                                class="mt-0.5 size-4 shrink-0 text-warning-ink"
                            />
                            <span>{{
                                hasName
                                    ? 'Name is matched. Every project needs one.'
                                    : 'Match a column to Name. Every project needs one.'
                            }}</span>
                        </li>
                        <li class="flex items-start gap-2.5">
                            <Check
                                class="mt-0.5 size-4 shrink-0 text-success-ink"
                            />
                            <span
                                >{{ columns.length - leftOutColumns.length }} of
                                {{ plural(columns.length, 'column') }} will be
                                imported.</span
                            >
                        </li>
                        <li
                            v-if="leftOutColumns.length"
                            class="flex items-start gap-2.5"
                        >
                            <Close
                                class="mt-0.5 size-4 shrink-0 text-muted-foreground"
                            />
                            <span class="text-muted-foreground"
                                >{{
                                    joinNames(
                                        leftOutColumns.map(
                                            (column) => column.name,
                                        ),
                                    )
                                }}
                                {{ leftOutColumns.length === 1 ? 'is' : 'are' }}
                                left out. Each project you import is yours, and
                                you can hand it on later.</span
                            >
                        </li>
                    </ul>
                </section>
            </aside>
        </div>

        <!-- Preview -->
        <template v-else-if="step === 'preview' && data && preview">
            <div
                class="grid grid-cols-[repeat(auto-fit,minmax(10rem,1fr))] gap-3"
            >
                <XKpiTile
                    label="Rows in the file"
                    :value="preview.total"
                    value-first
                    class="px-4.5 py-3.5"
                />
                <XKpiTile
                    label="Ready to import"
                    :value="preview.ready"
                    value-first
                    tone="success"
                    class="px-4.5 py-3.5"
                />
                <XKpiTile
                    label="Need a look"
                    :value="preview.problems"
                    value-first
                    tone="warning"
                    class="px-4.5 py-3.5"
                />
            </div>

            <section
                class="flex flex-col overflow-hidden rounded-card border border-card-border bg-card"
            >
                <XTabs
                    v-model="rowsTab"
                    :items="rowTabs"
                    variant="underline"
                    label="Rows"
                    class="[&>[role=tablist]]:px-3"
                >
                    <template v-for="tab in ['all', 'ready']" :key="tab" #[tab]>
                        <XSimpleTable
                            :columns="previewColumns"
                            :rows="shownRows"
                            row-key="number"
                            label="Rows as they will be imported"
                            empty-text="No rows are ready yet. Fix one on the Problems tab."
                            class="rounded-none [&_table]:min-w-190"
                        >
                            <template #cell-name="{ row }">
                                <span
                                    v-if="isField(row, 'name')"
                                    class="rounded-md bg-destructive/10 px-1.5 py-0.75 text-[0.8125rem] text-destructive-ink ring-[1.5px] ring-destructive-ink ring-inset"
                                    >Empty</span
                                >
                                <span
                                    v-else
                                    :class="[
                                        'font-medium',
                                        row.skipped &&
                                            'text-muted-foreground line-through',
                                    ]"
                                    >{{ row.name }}</span
                                >
                            </template>
                            <template #cell-status="{ row }">
                                <XStatusBadge :status="row.status" size="sm" />
                            </template>
                            <template
                                v-for="cell in ['starts', 'due'] as const"
                                :key="cell"
                                #[`cell-${cell}`]="{ row }"
                            >
                                <span
                                    v-if="
                                        isField(
                                            row,
                                            cell === 'starts'
                                                ? 'starts_on'
                                                : 'due_on',
                                        )
                                    "
                                    class="rounded-md bg-destructive/10 px-1.5 py-0.75 text-destructive-ink ring-[1.5px] ring-destructive-ink ring-inset"
                                    >{{ row[cell] ?? 'Empty' }}</span
                                >
                                <template v-else>{{
                                    row[cell] ?? '—'
                                }}</template>
                            </template>
                            <template #cell-mark="{ row }">
                                <TriangleAlert
                                    v-if="row.problem || row.skipped"
                                    class="size-4 text-warning-ink"
                                    :aria-label="
                                        row.skipped
                                            ? 'Left out'
                                            : 'Needs a look'
                                    "
                                />
                                <Check
                                    v-else
                                    class="size-4 text-success-ink"
                                    aria-label="Ready"
                                />
                            </template>
                        </XSimpleTable>
                        <p
                            class="border-t border-border px-5 py-3 text-[0.8125rem] text-muted-foreground"
                        >
                            {{ shownOf }}
                        </p>
                    </template>
                    <template #problems>
                        <div
                            class="flex flex-wrap items-center gap-3 px-5 py-3.5"
                        >
                            <p
                                class="flex-[1_1_22rem] text-sm text-muted-foreground"
                            >
                                Fix a value here, or leave the row out. To fix
                                many at once, download these rows, fix them in
                                your spreadsheet and import them again later.
                            </p>
                            <XButton
                                v-if="preview.leftOut"
                                as-child
                                size="sm"
                                severity="primary"
                                scheme="ghost"
                            >
                                <a
                                    :href="leftOut({ import: data.id }).url"
                                    download
                                >
                                    <Download class="size-4" />
                                    Download these rows
                                </a>
                            </XButton>
                        </div>
                        <p
                            v-if="!preview.troubled.length"
                            class="border-t border-border px-5 py-8 text-center text-sm text-muted-foreground"
                        >
                            Every row is ready.
                        </p>
                        <ul aria-label="Rows with problems">
                            <li
                                v-for="row in preview.troubled"
                                :key="row.number"
                                class="flex flex-wrap items-start gap-4 border-t border-border px-5 py-4"
                            >
                                <span
                                    class="w-13 shrink-0 pt-0.5 font-mono text-[0.8125rem] text-muted-foreground"
                                    >Row {{ row.number }}</span
                                >
                                <span
                                    class="flex min-w-0 flex-[1_1_16rem] flex-col gap-1"
                                >
                                    <span
                                        :class="[
                                            'text-sm font-medium',
                                            !row.name &&
                                                'font-normal text-muted-foreground',
                                            row.skipped && 'line-through',
                                        ]"
                                        >{{ row.name || 'No name' }}</span
                                    >
                                    <span
                                        class="text-[0.8125rem] text-muted-foreground"
                                        >{{ row.fieldLabel }} in your file:
                                        <span
                                            class="font-mono text-foreground/80"
                                            >{{
                                                row.original || '(empty)'
                                            }}</span
                                        ></span
                                    >
                                </span>
                                <span
                                    class="flex min-w-0 flex-[1_1_19rem] flex-col gap-1.5"
                                >
                                    <XInput
                                        v-model="fixes[row.number]"
                                        :label="row.fieldLabel"
                                        :placeholder="
                                            row.field === 'name'
                                                ? 'Give it a name'
                                                : undefined
                                        "
                                        :error="
                                            row.skipped
                                                ? undefined
                                                : (row.message ?? undefined)
                                        "
                                        :disabled="row.skipped"
                                        @blur="saveFix(row)"
                                        @keydown.enter.prevent="saveFix(row)"
                                    />
                                    <span
                                        v-if="row.skipped"
                                        class="text-[0.8125rem] text-muted-foreground"
                                        >Left out, it will not be imported</span
                                    >
                                    <span
                                        v-else-if="!row.message"
                                        class="inline-flex items-center gap-1.5 text-[0.8125rem] text-success-ink"
                                    >
                                        <Check class="size-4" />
                                        Fixed, it will be imported
                                    </span>
                                </span>
                                <XButton
                                    size="sm"
                                    severity="secondary"
                                    scheme="outline"
                                    class="shrink-0"
                                    @click="leave(row, !row.skipped)"
                                >
                                    {{
                                        row.skipped
                                            ? 'Bring it back'
                                            : 'Leave it out'
                                    }}
                                </XButton>
                            </li>
                        </ul>
                    </template>
                </XTabs>
                <div
                    class="flex flex-wrap items-center gap-2.5 border-t border-border bg-background px-5 py-3.5"
                >
                    <XButton
                        severity="neutral"
                        scheme="ghost"
                        @click="go('match')"
                    >
                        <ArrowLeft class="size-4" />
                        Back
                    </XButton>
                    <span class="ml-auto flex flex-wrap items-center gap-2.5">
                        <span
                            v-if="leftOutNote"
                            class="text-sm text-muted-foreground"
                            >{{ leftOutNote }}</span
                        >
                        <XButton
                            v-if="preview.problems && rowsTab !== 'problems'"
                            severity="secondary"
                            scheme="outline"
                            @click="rowsTab = 'problems'"
                        >
                            Fix {{ plural(preview.problems, 'row') }}
                        </XButton>
                        <XButton
                            :disabled="!preview.ready"
                            :loading="importing"
                            @click="startImport"
                        >
                            Import {{ plural(preview.ready, 'project') }}
                        </XButton>
                    </span>
                </div>
            </section>
        </template>

        <!-- Done -->
        <div
            v-else-if="step === 'done' && data && done"
            class="flex flex-wrap items-start gap-4.5"
        >
            <section
                class="flex min-w-0 flex-[3_1_35rem] flex-col overflow-hidden rounded-card border border-card-border bg-card"
            >
                <div class="flex flex-col items-start gap-3.5 px-8 pt-9 pb-7">
                    <span
                        :class="[
                            'grid size-14 place-items-center rounded-full',
                            done.undone
                                ? 'bg-muted text-muted-foreground'
                                : 'bg-success/12 text-success-ink',
                        ]"
                    >
                        <Undo v-if="done.undone" class="size-7" />
                        <CircleCheck v-else class="size-7" />
                    </span>
                    <h2
                        class="text-[1.625rem] font-semibold tracking-[-0.03em]"
                    >
                        {{
                            done.undone
                                ? 'This import was undone'
                                : `${plural(done.count, 'project')} imported`
                        }}
                    </h2>
                    <p
                        v-if="done.undone"
                        class="max-w-140 text-[0.9375rem]/relaxed text-muted-foreground"
                    >
                        Its projects were deleted. They can be restored for
                        {{ keepDays }} days from the list's deleted projects.
                    </p>
                    <p
                        v-else
                        class="max-w-140 text-[0.9375rem]/relaxed text-muted-foreground"
                    >
                        They are in your list now, each with its own key{{
                            done.count > 1
                                ? `, from ${done.firstKey} to ${done.lastKey}`
                                : `, ${done.firstKey}`
                        }}.<template v-if="done.leftOut">
                            {{
                                done.leftOut === 1
                                    ? '1 row was left out.'
                                    : `${done.leftOut} rows were left out.`
                            }}</template
                        >
                    </p>
                    <div class="mt-1.5 flex flex-wrap gap-2.5">
                        <XButton as-child>
                            <Link :href="index().url">
                                Open projects
                                <ArrowRight class="size-4" />
                            </Link>
                        </XButton>
                        <XButton as-child severity="secondary" scheme="outline">
                            <Link :href="importPage().url"
                                >Import another file</Link
                            >
                        </XButton>
                    </div>
                </div>
                <ul v-if="!done.undone" aria-label="Imported projects">
                    <li
                        v-for="project in done.projects"
                        :key="project.key"
                        class="flex items-center gap-3 border-t border-border px-4 py-2.75"
                    >
                        <span
                            class="size-2.5 shrink-0 rounded-[3px]"
                            :style="{ background: project.colour }"
                            aria-hidden="true"
                        />
                        <Link
                            :href="projectPage({ project: project.key }).url"
                            class="min-w-0 flex-1 truncate text-sm font-medium hover:underline"
                            >{{ project.name }}</Link
                        >
                        <span class="font-mono text-xs text-muted-foreground">{{
                            project.key
                        }}</span>
                        <XStatusBadge :status="project.status" size="sm" />
                    </li>
                    <li
                        v-if="done.count > done.projects.length"
                        class="border-t border-border px-4 py-2.75 text-[0.8125rem] text-muted-foreground"
                    >
                        and
                        {{
                            (done.count - done.projects.length).toLocaleString()
                        }}
                        more
                    </li>
                </ul>
            </section>

            <aside class="flex min-w-0 flex-[2_1_21rem] flex-col gap-4">
                <section
                    v-if="done.leftOut"
                    class="flex flex-col gap-3 rounded-card border border-card-border bg-card p-5"
                    aria-labelledby="left-out-title"
                >
                    <div class="flex items-center gap-2.5">
                        <TriangleAlert class="size-4.5 text-warning-ink" />
                        <h2
                            id="left-out-title"
                            class="text-[0.9375rem] font-semibold"
                        >
                            {{ plural(done.leftOut, 'row') }} left out
                        </h2>
                    </div>
                    <p class="text-[0.8125rem]/normal text-muted-foreground">
                        {{ done.leftOutReason }} Download
                        {{ done.leftOut === 1 ? 'it' : 'them' }} with the
                        reasons beside each, fix
                        {{ done.leftOut === 1 ? 'it' : 'them' }} and import the
                        file again.
                    </p>
                    <XButton
                        as-child
                        size="sm"
                        severity="secondary"
                        scheme="outline"
                        class="self-start"
                    >
                        <a :href="leftOut({ import: data.id }).url" download>
                            <Download class="size-4" />
                            left-out-rows.csv
                        </a>
                    </XButton>
                </section>
                <section
                    v-if="!done.undone"
                    class="flex flex-col gap-3 rounded-card border border-card-border bg-card p-5"
                    aria-labelledby="undo-title"
                >
                    <h2 id="undo-title" class="text-[0.9375rem] font-semibold">
                        Imported the wrong file?
                    </h2>
                    <p class="text-[0.8125rem]/normal text-muted-foreground">
                        Undo deletes the
                        {{
                            done.count === 1
                                ? 'new project'
                                : `${done.count} new projects`
                        }}. Like any deleted project,
                        {{ done.count === 1 ? 'it' : 'they' }} can be restored
                        for {{ keepDays }} days.
                    </p>
                    <XButton
                        size="sm"
                        severity="danger"
                        scheme="outline"
                        class="self-start"
                        @click="undoImport"
                    >
                        <Undo class="size-4" />
                        Undo this import
                    </XButton>
                </section>
            </aside>
        </div>
    </div>
</template>
