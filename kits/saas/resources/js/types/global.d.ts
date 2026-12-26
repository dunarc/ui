import type { SharedProps } from '@/types';

declare module 'vite/client' {
    interface ImportMetaEnv {
        readonly VITE_APP_NAME: string;
        /** Only in the kit's own repo, to preview a sign-in layout: split, centered, card or cover. */
        readonly VITE_AUTH_LAYOUT?: string;
        /** The same for the dashboard: sidebar or floating. */
        readonly VITE_DASHBOARD_LAYOUT?: string;
    }
}

declare module '@inertiajs/core' {
    export interface InertiaConfig {
        sharedPageProps: SharedProps;
    }
}
