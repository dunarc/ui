import type { Component } from 'vue';

export type XTreeId = string | number;

export type XTreeItem = {
    id: XTreeId;
    label: string;
    /** Replaces the folder or file icon the tree picks on its own. */
    icon?: Component;
    /** Rows inside this one. An empty list is an empty folder. */
    children?: XTreeItem[];
    /** Has rows that load when it opens. The tree calls load the first time. */
    hasChildren?: boolean;
    disabled?: boolean;
};

export type XTreeSelection = 'single' | 'multiple';

/** Rows inside a folder that loads when it opens. */
export type XTreeLoad = (item: XTreeItem) => Promise<XTreeItem[]>;
