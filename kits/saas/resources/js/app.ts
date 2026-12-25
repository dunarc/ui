import { createInertiaApp } from '@inertiajs/vue3';
// @kit teams
import { usePage } from '@inertiajs/vue3';
import type { SharedProps } from '@/types';
import { setUrlDefaults } from '@/wayfinder';
// @end
// @kit admin
import AdminLayout from '@/layouts/AdminLayout.vue';
// @end
import AppLayout from '@/layouts/AppLayout.vue';
import AuthLayout from '@/layouts/AuthLayout.vue';
// @kit billing
import CheckoutLayout from '@/layouts/CheckoutLayout.vue';
// @end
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
        // @kit billing

        // Checkout and Payment done, without the side menu.
        if (name === 'billing/Checkout' || name === 'billing/Done') {
            return CheckoutLayout;
        }
        // @end

        // @kit admin

        // The owner admin, with a side menu of its own.
        if (name.startsWith('admin/')) {
            return AdminLayout;
        }
        // @end

        return name.startsWith('errors/') ? ErrorLayout : AppLayout;
    },
    progress: {
        color: 'var(--color-primary)',
    },
});
