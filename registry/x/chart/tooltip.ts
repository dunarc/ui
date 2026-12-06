export type TooltipRow = { label: string; value: string; color: string };

function element(tag: string, className: string, text = ''): HTMLElement {
    const node = document.createElement(tag);

    node.className = className;
    // Never innerHTML: labels can come from anywhere.
    node.textContent = text;

    return node;
}

export function tooltipCard(title: string, rows: TooltipRow[]): HTMLElement {
    const card = element('div', 'min-w-32 rounded-lg border border-border bg-popover px-3 py-2 font-sans text-xs text-popover-foreground shadow-menu');

    card.append(element('p', 'mb-1 text-muted-foreground', title));

    for (const row of rows) {
        const line = element('div', 'flex items-center gap-2 py-0.5');
        const key = element('span', 'h-0.5 w-3 shrink-0 rounded-full');

        key.style.backgroundColor = row.color;
        line.append(key, element('span', 'font-semibold tabular-nums', row.value), element('span', 'text-muted-foreground', row.label));
        card.append(line);
    }

    return card;
}
