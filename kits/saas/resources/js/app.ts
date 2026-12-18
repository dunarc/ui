import { createInertiaApp } from '@inertiajs/vue3';
// @kit teams
import { usePage } from '@inertiajs/vue3';
import type { SharedProps } from '@/types';
import { setUrlDefaults } from '@/wayfinder';
// @end
import AppLayout from '@/layouts/AppLayout.vue';
import AuthLayout from '@/layouts/AuthLayout.vue';
import ErrorLayout from '@/layouts/ErrorLayout.vue';

const appName = import.meta.env.VITE_APP_NAME || 'Laravel';

// @kit teams
// Every address starts with the open team's, so links built in the browser fill it in.
setUrlDefaults(() => ({
    team: usePage<SharedProps>().props?.team?.current.slug,
}));
// @end

void createInertiaApp({
    title: (title) => (title ? `${title} · ${appName}` : appName),
    layout: (name) => {
        if (name.startsWith('auth/')) {
            return AuthLayout;
        }

        return name.startsWith('errors/') ? ErrorLayout : AppLayout;
    },
    progress: {
        color: 'var(--color-primary)',
    },
});
