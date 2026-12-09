/** What a line means. Plain output is muted, so commands, results and problems stand out. */
export type XTerminalTone = 'muted' | 'strong' | 'success' | 'warning' | 'error' | 'info';

/** A line of text. A string that starts with "$ " is a command. */
export type XTerminalLine = string | { text: string; tone?: XTerminalTone; command?: boolean };

export type XTerminalStepStatus = 'waiting' | 'running' | 'done' | 'failed';

export interface XTerminalStep {
    title: string;
    status: XTerminalStepStatus;
    /** Seconds, or your own text such as "1m 12s". */
    duration?: number | string;
    lines?: XTerminalLine[];
    /** Raw text from the command, colours included. Used in place of lines. */
    output?: string;
}
