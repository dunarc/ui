import type { XTerminalLine, XTerminalTone } from './types';

export interface XTerminalPart {
    text: string;
    tone?: XTerminalTone;
}

export interface XTerminalRow {
    command: boolean;
    parts: XTerminalPart[];
}

/** ANSI colour codes, mapped to the theme's colours so output reads well in light and dark. */
const ansiTones: Record<number, XTerminalTone> = {
    30: 'muted',
    31: 'error',
    32: 'success',
    33: 'warning',
    34: 'info',
    35: 'info',
    36: 'info',
    37: 'strong',
    90: 'muted',
    91: 'error',
    92: 'success',
    93: 'warning',
    94: 'info',
    95: 'info',
    96: 'info',
    97: 'strong',
};

// Colours and styles (ESC[…m), and every other escape sequence, which is dropped.
// eslint-disable-next-line no-control-regex
const escapes = /\x1b\[([\d;]*)m|\x1b\[[\d;?]*[A-Za-ln-z]|\x1b\][^\x07\x1b]*(?:\x07|\x1b\\)/g;

/** Turns raw command output into rows, keeping its colours. A carriage return rewrites its line, as progress bars do. */
export function parseOutput(output: string): XTerminalRow[] {
    let colour: XTerminalTone | undefined;
    // A coloured background, as in Laravel's INFO and ERROR labels, colours the text instead.
    let background: XTerminalTone | undefined;
    let bold = false;
    let dim = false;

    const lines = output.replace(/\r\n/g, '\n').replace(/\n$/, '').split('\n');

    return lines.map((raw) => {
        const line = raw.slice(raw.lastIndexOf('\r') + 1);
        const parts: XTerminalPart[] = [];
        let start = 0;

        const push = (text: string) => {
            if (text) {
                parts.push({ text, tone: background ?? colour ?? (bold ? 'strong' : dim ? 'muted' : undefined) });
            }
        };

        for (const match of line.matchAll(escapes)) {
            push(line.slice(start, match.index));
            start = match.index + match[0].length;

            if (match[1] === undefined) {
                continue;
            }

            const codes = (match[1] || '0').split(';').map(Number);

            for (let index = 0; index < codes.length; index++) {
                const code = codes[index]!;

                if (code === 0) {
                    [colour, background, bold, dim] = [undefined, undefined, false, false];
                } else if (code === 1) {
                    bold = true;
                } else if (code === 2) {
                    dim = true;
                } else if (code === 22) {
                    [bold, dim] = [false, false];
                } else if (code === 39) {
                    colour = undefined;
                } else if (code === 49) {
                    background = undefined;
                } else if (code === 38 || code === 48) {
                    // 256 colours and true colour have no theme colour to match, so the text keeps its default.
                    index += codes[index + 1] === 5 ? 2 : 4;
                } else if (ansiTones[code]) {
                    colour = ansiTones[code];
                } else if (ansiTones[code - 10]) {
                    background = ansiTones[code - 10];
                }
            }
        }

        push(line.slice(start));

        return { command: false, parts };
    });
}

/** Turns lines into rows, followed by the raw output, so a command can sit above what it prints. */
export function toRows(lines: readonly XTerminalLine[] = [], output = ''): XTerminalRow[] {
    const rows: XTerminalRow[] = [];

    for (const line of lines) {
        const { text, tone, command } = typeof line === 'string' ? { text: line, tone: undefined, command: undefined } : line;
        const isCommand = command ?? (tone === undefined && text.startsWith('$ '));

        if (isCommand) {
            rows.push({ command: true, parts: [{ text: text.replace(/^\$ /, ''), tone: tone ?? 'strong' }] });
        } else if (text.includes('\x1b[')) {
            rows.push(...parseOutput(text));
        } else {
            rows.push(...text.split('\n').map((part) => ({ command: false, parts: part ? [{ text: part, tone }] : [] })));
        }
    }

    return output ? [...rows, ...parseOutput(output)] : rows;
}

/** The text that Copy puts on the clipboard: commands keep their $, colours are dropped. */
export function rowsText(rows: readonly XTerminalRow[]): string {
    return rows.map((row) => (row.command ? '$ ' : '') + row.parts.map((part) => part.text).join('')).join('\n');
}

/** 14 becomes "14s", and 75 becomes "1m 15s". Text is shown as it is. */
export function durationText(duration: number | string | undefined): string {
    if (typeof duration !== 'number') {
        return duration ?? '';
    }

    const seconds = Math.round(duration);

    return seconds < 60 ? `${seconds}s` : `${Math.floor(seconds / 60)}m ${seconds % 60}s`;
}
