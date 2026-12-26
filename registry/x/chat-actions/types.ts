import type { Component } from 'vue';

/** A way to try again, such as `{ label: 'Shorter', value: 'shorter' }`. */
export interface XChatRetry {
    label: string;
    value: string;
    icon?: Component;
}
