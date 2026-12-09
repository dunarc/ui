/** The status the AI SDK's `useChat` gives. */
export type XChatStatus = 'ready' | 'submitted' | 'streaming' | 'error';

export interface XChatModel {
    value: string;
    label: string;
    description?: string;
}
