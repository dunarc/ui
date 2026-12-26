import type { Component } from 'vue';
import type { XChatApproval } from '@/components/x/chat-confirmation';
import type { XChatQuestionItem } from '@/components/x/chat-question';
import type { XChatToolPart } from '@/components/x/chat-tool';

/** The shape the AI SDK's `useChat` gives back, so its messages can be passed in as they are. */
export interface XChatUIMessage {
    id: string;
    role: 'user' | 'assistant' | 'system';
    parts: XChatPart[];
}

export interface XChatTextPart {
    type: 'text';
    text: string;
    state?: 'streaming' | 'done';
}

export interface XChatReasoningPart {
    type: 'reasoning';
    text: string;
    state?: 'streaming' | 'done';
}

export interface XChatSourcePart {
    type: 'source-url';
    sourceId: string;
    url: string;
    title?: string;
}

export interface XChatFilePart {
    type: 'file';
    mediaType: string;
    url: string;
    filename?: string;
}

export type XChatPart = XChatTextPart | XChatReasoningPart | XChatToolPart | XChatSourcePart | XChatFilePart | { type: string; [key: string]: unknown };

/** How a tool is shown: its name, icon and the question asked before it runs. */
export interface XChatToolInfo {
    title?: string;
    icon?: Component;
    approval?: (input: unknown) => XChatApproval;
    /** The tool asks the person something, and their answers are its result. `true` when its input is `{ questions }`, or a function that reads them from the input. */
    question?: true | ((input: unknown) => XChatQuestionItem[]);
}
