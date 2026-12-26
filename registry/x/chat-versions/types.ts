export interface XChatVersionsLabels {
    /** Names the group for screen readers. */
    group: string;
    previous: string;
    next: string;
    /** Can have `{current}` and `{total}`. */
    progress: string;
}

export interface XChatChoiceLabels {
    group: string;
    /** Names an answer. Can have `{letter}`. */
    answer: string;
    choose: string;
    chosen: string;
}
