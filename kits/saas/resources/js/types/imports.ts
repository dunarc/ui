import type { XStatus } from '@/components/x/status-badge';
import type { Id } from '@/types';
import type { ProjectStage, StatusOption } from '@/types/projects';

/** A field a column can become, as ProjectImport::FIELDS names it. */
export type ImportField =
    | 'name'
    | 'status'
    | 'area'
    | 'starts_on'
    | 'due_on'
    | 'description';

export type ImportColumn = {
    index: number;
    name: string;
    /** The first few different values, such as "Active, Blocked, Finished". */
    samples: string;
    field: ImportField | null;
    /** Each different value and the status it becomes. Columns with too many values have none. */
    values: { value: string; status: ProjectStage }[] | null;
};

/** A row of the preview table, from ImportController::previewRow(). */
export type ImportPreviewRow = {
    number: number;
    name: string;
    status: XStatus;
    area: string | null;
    starts: string | null;
    due: string | null;
    /** The field that stops it, marked in the table. */
    problem: ImportField | null;
    skipped: boolean;
};

/** A row on the Problems tab. */
export type ImportProblem = {
    number: number;
    name: string;
    field: ImportField;
    fieldLabel: string;
    /** As in the file. */
    original: string;
    /** As it is now, after any fix. */
    value: string;
    /** What still stops it. Null once it is fixed. */
    message: string | null;
    skipped: boolean;
};

export type ImportData = {
    id: Id;
    fileName: string;
    fileSize: number;
    rowCount: number;
    columnCount: number;
    columns: ImportColumn[];
    dateFormat: 'dmy' | 'mdy' | 'ymd';
    /** The date that showed how dates are written, such as 31/01/2027. */
    dateGuess: string | null;
    preview: {
        total: number;
        ready: number;
        problems: number;
        leftOut: number;
        rows: ImportPreviewRow[];
        readyRows: ImportPreviewRow[];
        troubled: ImportProblem[];
    } | null;
    done: {
        count: number;
        firstKey: string | null;
        lastKey: string | null;
        projects: {
            key: string;
            name: string;
            colour: string;
            status: XStatus;
        }[];
        leftOut: number;
        leftOutReason: string | null;
        undone: boolean;
    } | null;
};

export type ImportStep = 'upload' | 'match' | 'preview' | 'done';

export type ImportProps = {
    step: ImportStep;
    import: ImportData | null;
    template: { column: string; needed: boolean; example: string }[];
    fields: { value: ImportField; label: string }[];
    formats: { value: ImportData['dateFormat']; label: string }[];
    statuses: StatusOption[];
    limits: { mb: number; rows: number };
    keepDays: number;
};
