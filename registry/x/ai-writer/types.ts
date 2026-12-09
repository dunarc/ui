import type { Component } from 'vue';

export interface XAiWriteAction {
    value: string;
    label: string;
    icon?: Component;
}

export interface XAiWriteRequest {
    /** improve, spelling, shorter, translate or one of your own. */
    action: string;
    /** The selected words, or all the text when nothing is selected. */
    text: string;
    /** For translate. */
    language?: string;
}
