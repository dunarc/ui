export interface XPlaylistItem {
    title: string;
    /** A line under the title, such as who is speaking. */
    description?: string;
    /** A small picture at the start of the row. */
    image?: string;
    /** Shown at the end of the row: seconds, or your own words. */
    time?: number | string;
    /** In place of its place in the list, such as an episode number. `false` leaves it out. */
    number?: number | string | false;
    /** Has a tick in place of the number. */
    done?: boolean;
    /** Can't be played yet. A press sends `locked` instead. */
    locked?: boolean;
}

export interface XPlaylistLabels {
    /** Names the list for screen readers. */
    list: string;
    /** Read out after the title. */
    done: string;
    locked: string;
}
