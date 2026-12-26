export interface XChatHistoryItem {
    id: string | number;
    title: string;
    /** When something was last said. Chats are grouped and ordered by it. */
    at: Date | string | number;
    pinned?: boolean;
    /** The assistant is still answering in it. */
    busy?: boolean;
    /** It has an answer the person has not seen. */
    unread?: boolean;
    /** Makes it a link, such as `/chat/12`. */
    href?: string;
    /** Words from the chat, which are searched too. What is found shows under the title. */
    text?: string;
}

export type XChatHistoryAction = 'rename' | 'pin' | 'share' | 'delete';

export interface XChatHistoryLabels {
    /** Names the list for screen readers. */
    title: string;
    create: string;
    search: string;
    clear: string;
    pinned: string;
    today: string;
    yesterday: string;
    /** The seven days before yesterday. */
    week: string;
    /** The thirty days before that. Older chats are under the name of their month. */
    month: string;
    /** Names the menu of a chat. Can have `{title}`. */
    options: string;
    rename: string;
    /** Names the field for a new name. */
    name: string;
    pin: string;
    unpin: string;
    share: string;
    delete: string;
    deleted: string;
    undo: string;
    busy: string;
    unread: string;
    loading: string;
    /** Can have `{search}`. */
    noResults: string;
    emptyTitle: string;
    emptyText: string;
    failed: string;
    retry: string;
}
