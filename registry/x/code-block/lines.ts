export interface XCodeLine {
    text: string;
    /** Shown before the text and left out when copying. */
    sign: '' | '+' | '−' | '$';
    /** What a command printed. */
    output?: boolean;
}

const split = (code: string) => code.replace(/\r\n/g, '\n').replace(/^\n+|\s+$/g, '').split('\n');

export const plainLines = (code: string): XCodeLine[] => split(code).map((text) => ({ text, sign: '' }));

/** Lines that start with + or - are changes. Text copied from `git diff` also has a space before every other line. */
export function diffLines(code: string): XCodeLine[] {
    const lines = split(code);
    const isChange = (line: string) => /^[+\-−]/.test(line);
    const padded = lines.every((line) => line === '' || isChange(line) || line.startsWith(' '));

    return lines.map((line) => ({
        text: isChange(line) || padded ? line.slice(1) : line,
        sign: line.startsWith('+') ? '+' : isChange(line) ? '−' : '',
    }));
}

/** When some lines start with `$ `, those are the commands and the rest is what they printed. */
export function terminalLines(code: string): XCodeLine[] {
    const lines = split(code);
    const hasOutput = lines.some((line) => line.startsWith('$ '));
    let continues = false;

    return lines.map((line) => {
        const isCommand = line.startsWith('$ ');
        const output = !continues && (hasOutput ? !isCommand : line.startsWith('#'));
        const sign = continues || output || line === '' ? '' : '$';

        continues = !output && line.endsWith('\\');

        return { text: isCommand ? line.slice(2) : line, sign, output };
    });
}

/** What the copy button gives: no removed lines, and no command output. */
export const copyText = (lines: XCodeLine[]): string =>
    lines
        .filter((line) => line.sign !== '−' && !line.output)
        .map((line) => line.text)
        .join('\n');

/** Turns `4-6,9` into line numbers. */
export function parseLines(ranges = ''): Set<number> {
    const numbers = new Set<number>();

    for (const range of ranges.split(',')) {
        const [from = 0, to = from] = range.split('-').map(Number);

        for (let line = from; line <= to; line += 1) {
            numbers.add(line);
        }
    }

    return numbers;
}
