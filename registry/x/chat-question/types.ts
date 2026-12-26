/** One answer to pick from. */
export interface XChatQuestionOption {
    label: string;
    /** What comes back when it is picked. The label by default. */
    value?: string;
    description?: string;
    /** Marks the answer the assistant would pick. */
    suggested?: boolean;
    /** The address of a picture. With one, the answers show as tiles. */
    image?: string;
}

export interface XChatQuestionItem {
    question: string;
    description?: string;
    options?: XChatQuestionOption[];
    /** More than one answer can be picked. */
    multiple?: boolean;
    /** "Something else", with a box to type in. On by default. */
    other?: boolean;
}

/** One answered question, ready to send back to the model. */
export interface XChatAnswer {
    question: string;
    /** What was picked or typed. Empty when it was skipped. */
    answers: string[];
    skipped: boolean;
}

export interface XChatQuestionLabels {
    suggested: string;
    other: string;
    otherPlaceholder: string;
    back: string;
    skip: string;
    next: string;
    send: string;
    /** On the button once several answers to one question are picked. `{count}` is filled in. */
    sendCount: string;
    sending: string;
    /** `{current}` and `{total}` are filled in. */
    progress: string;
    answered: string;
    skipped: string;
    allSkipped: string;
}
