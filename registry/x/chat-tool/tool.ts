import type { XChatToolPart } from './types';

export function toolNameOf(part: XChatToolPart): string {
    return part.type === 'dynamic-tool' ? (part.toolName ?? 'tool') : part.type.slice(5);
}

/** searchInvoices, search_invoices and search-invoices all become "Search invoices". */
export function toolTitle(name: string): string {
    const words = name
        .replace(/([a-z\d])([A-Z])/g, '$1 $2')
        .replace(/[_-]+/g, ' ')
        .trim()
        .toLowerCase();

    return words.charAt(0).toUpperCase() + words.slice(1);
}
