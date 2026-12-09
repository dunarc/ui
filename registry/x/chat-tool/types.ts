export type XChatToolState =
    | 'input-streaming'
    | 'input-available'
    | 'approval-requested'
    | 'approval-responded'
    | 'output-available'
    | 'output-error'
    | 'output-denied';

/** `tool-searchInvoices` for a tool named searchInvoices, or `dynamic-tool` with `toolName`. */
export interface XChatToolPart {
    type: `tool-${string}` | 'dynamic-tool';
    toolName?: string;
    toolCallId: string;
    state: XChatToolState;
    input?: unknown;
    output?: unknown;
    errorText?: string;
    approval?: { id: string; approved?: boolean; reason?: string };
}
