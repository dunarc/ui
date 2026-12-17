/** The signed-in person, as every page gets them. */
export type User = {
    id: number;
    name: string;
    email: string;
};

/** Messages a controller sends with a redirect, such as back()->with('success', 'Saved.'). */
export type Flash = {
    success: string | null;
    error: string | null;
    warning: string | null;
    info: string | null;
};

/** A row of Laravel's notifications table. Its fields for the bell are in `data`. */
export type DatabaseNotification = {
    id: string;
    data: Record<string, unknown>;
    read_at: string | null;
    created_at: string;
};

/** What HandleInertiaRequests shares with every page. */
export type SharedProps = {
    name: string;
    auth: {
        user: User | null;
    };
    sidebarOpen: boolean;
    notifications: DatabaseNotification[];
    flash: Flash;
};
