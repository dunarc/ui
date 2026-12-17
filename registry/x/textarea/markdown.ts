export type XMarkdownFormat = 'bold' | 'italic' | 'link' | 'bulletList' | 'numberList';

/** The new text, and what to select in it afterwards. */
export type XMarkdownResult = { text: string; start: number; end: number };

const marks = { bold: '**', italic: '_' };

/**
 * Writes Markdown around the selected text, as the toolbar's buttons do. Bold and italic wrap the
 * selection, or take the marks off again when they are already there. A link selects its address to
 * type over. Lists put a marker at the start of each selected line.
 */
export function formatMarkdown(text: string, start: number, end: number, format: XMarkdownFormat): XMarkdownResult {
    const selected = text.slice(start, end);

    if (format === 'bold' || format === 'italic') {
        const mark = marks[format];
        const before = text.slice(start - mark.length, start);
        const after = text.slice(end, end + mark.length);

        if (before === mark && after === mark) {
            return { text: text.slice(0, start - mark.length) + selected + text.slice(end + mark.length), start: start - mark.length, end: end - mark.length };
        }

        return { text: text.slice(0, start) + mark + selected + mark + text.slice(end), start: start + mark.length, end: end + mark.length };
    }

    if (format === 'link') {
        const label = selected || 'link text';
        const link = `[${label}](https://)`;
        const address = start + label.length + 3;

        return { text: text.slice(0, start) + link + text.slice(end), start: address, end: address + 'https://'.length };
    }

    // Whole lines, from the start of the first one selected.
    const lineStart = text.lastIndexOf('\n', start - 1) + 1;
    const lines = text.slice(lineStart, end).split('\n');
    const marker = (index: number) => (format === 'bulletList' ? '- ' : `${index + 1}. `);
    const pattern = format === 'bulletList' ? /^- / : /^\d+\. /;
    const listed = lines.every((line) => pattern.test(line));
    const changed = lines.map((line, index) => (listed ? line.replace(pattern, '') : marker(index) + line)).join('\n');

    return { text: text.slice(0, lineStart) + changed + text.slice(end), start: lineStart, end: lineStart + changed.length };
}
